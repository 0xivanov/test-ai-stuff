DevOps Infrastructure Architecture
### 1. Executive Summary
This document outlines the cloud infrastructure architecture for the "Age of Empires: Bridge to a Better World" token bridge. The project requires an exceptionally secure, reliable, and performant off-chain system to support the on-chain smart contracts.
The proposed architecture is built on **Amazon Web Services (AWS)**, leveraging a container-based, serverless-first approach to meet the project's goals. The core backend services will be deployed as containerized applications on **AWS Fargate**, which provides robust isolation and removes the operational burden of managing servers. Data persistence will be handled by **Amazon Aurora (PostgreSQL compatible)** for its high availability and performance. The most critical security component, the relayer's private key, will be managed exclusively by **AWS Key Management Service (KMS)**, ensuring the key never leaves a Hardware Security Module (HSM).
This design prioritizes **security by design** and **operational excellence**, providing a scalable foundation that directly supports the key business requirements of safety, speed, and reliability.
---
### 2. Business & Technical Requirements
This architecture is designed to satisfy the non-functional requirements (NFRs) and operational needs derived from the Software Design Document.
- **Availability**: The system must achieve **99.5% uptime**. This dictates a multi-Availability Zone (Multi-AZ) deployment for all critical components, including compute and database layers.
- **Performance**: The infrastructure must support end-to-end transaction times of under 2 minutes. This requires low-latency connections to blockchain RPC nodes and a highly performant database capable of fast reads/writes for transaction tracking.
- **Scalability**: The architecture must support **500 concurrent users** and be capable of scaling horizontally to handle future growth. The compute layer must be able to scale based on traffic and processing load.
- **Security**: This is the paramount requirement.
- **Relayer Key Security**: The relayer's signing key must be protected from exposure at all costs.
- **Network Isolation**: Backend components must be isolated from the public internet.
- **Data Protection**: All data must be encrypted at rest and in transit.
- **Least Privilege**: All system components must operate with the minimum permissions necessary to function.
- **Cost-Effectiveness**: While not explicitly defined, the architecture should favor services that reduce operational overhead and scale with usage to manage costs effectively.
---
### 3. Proposed Architecture
### High-Level Diagram
The diagram below provides a conceptual overview of the proposed AWS infrastructure.
```mermaid
graph TD
subgraph CI/CD
GitHub["GitHub Actions (CI/CD)"]
end
subgraph UserBrowser ["User's Browser"]
WebApp["WebApp (Running in Browser)"]
end
subgraph "AWS Cloud"
subgraph GlobalServices ["Global Services"]
R53["Route 53 (DNS & Domain Registrar)"]
CF["CloudFront CDN"]
S3["S3 Bucket (Hosts Web App Files)"]
end
subgraph "AWS Region (eu-west-1, Ireland)"
ECR["ECR (Container Registry)"]
subgraph VPC
subgraph PublicSubnets ["Public Subnets (Multi-AZ)"]
ALB["Application Load Balancer"]
NAT["NAT Gateway"]
end
subgraph PrivateSubnets ["Private Subnets (Multi-AZ)"]
subgraph FargateServices ["ECS on Fargate (with Service Discovery)"]
APIGateway["API Gateway Service"]
HistorySvc["History Service"]
EthMonitor["Ethereum Monitor"]
SolSubmitter["Solana Submitter"]
TxSigner["Transaction Signer"]
end
DB["Amazon Aurora PostgreSQL (Multi-AZ)"]
KMS["AWS KMS Endpoint"]
SM["Secrets Manager Endpoint"]
end
end
end
end
subgraph "External Services"
EthRPC["Ethereum RPC Provider"]
SolRPC["Solana RPC Provider"]
end
%% Define logical flows
GitHub -- "Pushes image" --> ECR
ECR -- "Fargate pulls image" --> FargateServices
UserBrowser -- "Requests site (DNS)" --> R53
R53 -- "Resolves to CDN" --> CF
CF -- "Fetches app files" --> S3
CF -- "Delivers app to browser" --> UserBrowser
WebApp -- "Makes API calls" --> ALB
ALB -- "Routes traffic to" --> APIGateway & HistorySvc
%% Internal Service Communication
EthMonitor -- "Internal Call" --> TxSigner
TxSigner -- "Internal Call" --> SolSubmitter
APIGateway -- "Internal Call (for manual claim)" --> TxSigner
%% External Communication
EthMonitor -- "Reads events via" --> NAT -- "HTTPS" --> EthRPC
SolSubmitter -- "Submits txs via" --> NAT -- "HTTPS" --> SolRPC
%% Data and Security
FargateServices -- "Read/Write" --> DB
TxSigner -- "Requests signing operation" --> KMS
FargateServices -- "Fetches credentials/keys" --> SM
%% Apply styles
style VPC fill:#f9f9f9,stroke:#333,stroke-width:2px
style PublicSubnets fill:#e6f2ff,stroke:#333
style PrivateSubnets fill:#fff0e6,stroke:#333
```
### Component Breakdown
- **Domain & DNS (Amazon Route 53)**: Route 53 will serve two critical functions:
- **Domain Registrar**: The project's public domain name will be purchased, renewed, and managed directly within Route 53 for centralized administration.
- **DNS Service**: It will resolve the domain name, routing user traffic to the appropriate AWS resources (CloudFront for the frontend, ALB for the API).
- **Frontend Hosting (Amazon S3 & CloudFront)**: The React-based Single-Page Application (SPA) will be hosted in an **S3 bucket**. **Amazon CloudFront** will serve as the Content Delivery Network (CDN) to provide low-latency access globally, cache static assets, and terminate SSL/TLS encryption.
- **Container Registry (Amazon ECR)**: The **Elastic Container Registry** is a private Docker registry where the CI/CD pipeline will store the container images for all backend services. Fargate will pull images directly from ECR for deployments.
- **Networking (Amazon VPC)**: A Virtual Private Cloud (VPC) will provide a logically isolated network environment.
- **Public Subnets**: Will contain the Application Load Balancer and NAT Gateways. These are the only components directly exposed to the internet.
- **Private Subnets**: Will host all backend Fargate services and the Aurora database cluster. These components cannot be accessed directly from the internet, enforcing strict network security.
- **NAT Gateway**: Allows services in the private subnets (like the Ethereum Monitor and Solana Submitter) to initiate outbound connections to blockchain RPC endpoints while blocking unsolicited inbound traffic.
- **Compute (AWS ECS on Fargate)**: The backend services (Go) will be packaged as Docker containers and run on **AWS Fargate**. This serverless compute engine removes the need to manage underlying EC2 instances. Each component from the SDD will be a separate Fargate "Service" with service discovery enabled via **AWS Cloud Map**.
- **Load Balancing (Application Load Balancer - ALB)**: The ALB serves as the single entry point for all API traffic from the frontend. It provides SSL termination, health checks, and routes requests to the appropriate backend services (`API Gateway`, `History Service`).
- **Database (Amazon Aurora - PostgreSQL)**: A Multi-AZ **Aurora cluster** is chosen for its superior performance, scalability, and high availability compared to standard RDS. It will automatically fail over to a standby instance in another AZ in case of an outage.
- **Security & Secrets**:
- **AWS Key Management Service (KMS)**: The cornerstone of our security design. The relayer's private key will be an **asymmetric key stored in KMS**. The `Transaction Signer` service will be granted a tightly scoped IAM role that *only* allows it to call the `kms:Sign` API for this specific key.
- **AWS Secrets Manager**: Used to store and rotate database credentials and API keys for third-party RPC providers. These secrets are securely injected into the Fargate tasks at runtime.
- **CI/CD (GitHub Actions & AWS ECR)**: A CI/CD pipeline will be established using GitHub Actions. Upon a merge to the main branch, it will build the backend Docker images, run tests, and push the images to **Amazon Elastic Container Registry (ECR)**. A final step will trigger a deployment to the ECS Fargate services.
- **Monitoring & Logging (Amazon CloudWatch)**: All Fargate services will stream their logs to **CloudWatch Logs**. We will configure CloudWatch Alarms on key metrics (e.g., Fargate CPU/Memory utilization, ALB 5xx error rates, database connection count) to alert the operations team of any issues.
---
### 4. Design Decisions & Trade-offs
This section documents the justification for key architectural choices.
- **Compute: AWS Fargate vs. EC2**
- **Chosen**: **Fargate**.
- **Justification**: Fargate abstracts away server management, patching, and scaling of the underlying host machines. This significantly reduces operational overhead and allows the team to focus on the application. It aligns perfectly with a modern DevOps philosophy and is ideal for our container-based microservices.
- **Trade-off**: Less control over the host environment and potentially higher cost at massive, sustained scale compared to finely-tuned EC2 Reserved Instances. For this project's requirements, the operational simplicity far outweighs the potential cost difference.
- **Database: Amazon Aurora vs. RDS PostgreSQL**
- **Chosen**: **Aurora**.
- **Justification**: The SDD mandates high reliability and performance. Aurora offers a 6-way replicated storage backend across 3 AZs, providing higher availability and faster failover than a standard Multi-AZ RDS deployment. Its performance is also superior, which is critical for the transaction history and status lookup endpoints.
- **Trade-off**: Aurora is generally more expensive than RDS for the same instance size. This is a deliberate trade-off, prioritizing reliability and performance for a financially sensitive application.
- **Key Management: AWS KMS vs. Self-Managed Vault**
- **Chosen**: **AWS KMS**.
- **Justification**: The security of the relayer key is non-negotiable. AWS KMS provides a fully managed, FIPS 140-2 validated HSM environment. Managing our own HashiCorp Vault instance would introduce significant operational complexity and security responsibilities (e.g., managing unseal keys, backups, replication). Using KMS is the most secure and operationally sound choice.
- **Trade-off**: Vendor lock-in for the key management system. This is an acceptable trade-off for the massive security and reliability gains.
- **Blockchain Node Access: RPC Provider vs. Self-Hosted Nodes**
- **Chosen**: Use a reputable **RPC Provider** (e.g., Alchemy, Infura).
- **Justification**: Running, maintaining, and syncing full nodes for both Ethereum and Solana is a complex and resource-intensive operational task. RPC providers offer globally distributed, highly available, and performant access to the blockchains, which we can leverage as a service. This drastically reduces our infrastructure footprint and operational burden.
- **Trade-off**: We are placing trust in a third-party service for blockchain connectivity. This risk is mitigated by selecting a well-established provider and having the ability to switch providers if necessary.
---
### 5. High-Level Implementation Roadmap
This roadmap outlines the strategic phases for building the infrastructure.
- **Phase 1: Network & Security Foundation**
1. Provision the VPC, public/private subnets, NAT Gateway, and Security Groups.
2. Create the relayer's asymmetric signing key in AWS KMS.
3. Define foundational IAM roles for administrators and CI/CD pipelines.
4. Set up AWS Secrets Manager for storing initial secrets (e.g., RPC provider API keys).
- **Phase 2: Data & Container Foundation**
1. Deploy the Multi-AZ Aurora PostgreSQL cluster into the private subnets.
2. Create the Amazon ECR repositories to store the Docker images.
3. Build the initial CI/CD pipeline in GitHub Actions to build and push images to ECR.
- **Phase 3: Application Deployment**
1. Create ECS Task Definitions and Services for each backend component.
2. Configure IAM Task Roles with least-privilege permissions (e.g., granting the `Transaction Signer` task role `kms:Sign` permission).
3. Deploy the services to Fargate.
4. Configure the Application Load Balancer to route traffic to the public-facing services.
- **Phase 4: Frontend & DNS**
1. Create the S3 bucket for static web hosting and configure the CloudFront distribution.
2. Configure Route 53 to point the application's domain to the CloudFront distribution and the API subdomain to the ALB.
- **Phase 5: Monitoring & Hardening**
1. Configure CloudWatch Dashboards to monitor key application and infrastructure metrics.
2. Implement critical CloudWatch Alarms for error rates, performance degradation, and security events.
3. Conduct a final review of all Security Group rules and IAM policies to ensure they are as restrictive as possible.
---
### 6. Security & Compliance Considerations
This design embeds security at every layer of the infrastructure.
- **IAM**: The **Principle of Least Privilege** will be strictly enforced. Each Fargate service will have its own IAM Task Role with the bare minimum permissions required. The `Transaction Signer` role is the most critical and will *only* be able to perform signing operations with its designated KMS key.
- **Encryption**:
- **At Rest**: All data in the Aurora database and S3 bucket will be encrypted using AWS-managed keys.
- **In Transit**: All communication between the user and the ALB/CloudFront, and between AWS services internally, will use TLS 1.2+.
- **Network Security**: All stateful components (database, backend services) reside in private subnets with no direct ingress from the internet. Security Groups will be configured as a stateful firewall, allowing traffic only from trusted sources on specific ports (e.g., the database Security Group will only allow inbound traffic from the Fargate services' Security Group).
- **Auditing**: **AWS CloudTrail** will be enabled for the entire account, providing a complete audit log of all API actions taken by users and services. This is critical for forensic analysis in the event of a security incident. VPC Flow Logs will also be enabled for network traffic monitoring.
## 7. Cost Estimation & Forecast
This section provides a high-level forecast of the monthly operational costs for the "Age of Empires" Token Bridge infrastructure on AWS.
**Disclaimer**: This is a strategic estimate, not a formal quote. Actual costs will vary based on real-world user traffic, data transfer volumes, and transaction processing loads. The estimates are based on the **`eu-west-1` (Ireland)** region.
---
### Architectural Tiers & Cost Breakdown
To align infrastructure spending with the project's needs, we've defined two distinct architectural tiers: a low-cost option for non-production environments and a resilient, high-availability option for the live application.
The following table provides a side-by-side comparison of the estimated monthly costs for each.
| **Service Component** | **🧪 Budget (Non-Production)** | **🏢 Production (High-Availability)** |
| --- | --- | --- |
| Compute (AWS Fargate) | $100 - $140 (Based on 1 replica per service) | $200 - $275 (Based on 2+ replicas per service for redundancy) |
| Database (RDS / Aurora) | $20 - $30 (Single-AZ db.t4g.micro RDS instance) | $100 - $150 (Multi-AZ Aurora Cluster for automatic failover) |
| Networking (NAT & Data) | $40 - $60 (1 NAT Gateway for a single AZ) | $80 - $120 (2 NAT Gateways for HA across two AZs) |
| Load Balancing (ALB) | $25 - $40 (1 Application Load Balancer for routing) | $25 - $40 (1 Application Load Balancer for routing) |
| Security (AWS KMS) | $10 - $15 (1 asymmetric key for the relayer) | $10 - $15 (1 asymmetric key for the relayer) |
| Monitoring (CloudWatch) | $15 - $25 (Baseline logs and metrics) | $20 - $30 (Higher log volume from more resources) |
| Other Services | $15 - $20 (Route 53, S3, ECR storage) | $15 - $20 (Route 53, S3, ECR storage) |
| Total Est. Monthly Cost | $225 - $330 | $450 - $650 |
Export to Sheets
---
### Summary of Tiers
- **🧪 Budget (Non-Production)**
This architecture is optimized for the lowest possible cost, making it ideal for **development, staging, and testing**. It intentionally sacrifices redundancy by running in a Single-Availability Zone with no automatic failover.
- **🏢 Production (High-Availability)**
This is the recommended architecture for any live, user-facing application. It is fully redundant across multiple Availability Zones to ensure high uptime and resilience. Within this tier, the database can be tuned based on traffic patterns:
- **Provisioned Aurora**: Best for predictable, stable traffic, offering a fixed monthly cost and guaranteed performance.
- **Aurora Serverless v2**: Best for new launches or "spiky" traffic. The cost scales with usage, potentially lowering your bill during idle times while still providing full high availability.
---
### Cost Optimization Strategies
As the project scales, we will actively manage costs. The following strategies will be considered for the production tier:
- **AWS Savings Plans**: Once we have a predictable baseline for Fargate usage, we can commit to a 1 or 3-year Compute Savings Plan to significantly reduce hourly compute costs.
- **Right-Sizing Resources**: We will start with conservative resource allocations and use CloudWatch Container Insights to monitor their actual CPU and memory usage. We will then "right-size" the tasks and database instances to eliminate waste and ensure we aren't overprovisioning.
- **Data Transfer Monitoring**: Outbound data from the NAT Gateway will be a key metric to watch. Optimizing how services communicate with external RPC endpoints can help control these costs.