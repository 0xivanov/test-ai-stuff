## Test Strategy: Age Of Empires: Bridge to a Better World (Comprehensive Version)
- **Document Version:** 1.2
- **Date:** October 6, 2025
- **Source Document:** Product Requirement Document (PRD) v1.0
This document provides a complete and detailed Test Strategy. It includes not only the final strategic decisions but also the underlying rationale, justifications, and direct connections to the source PRD to give a full picture of the quality assurance plan.
**Contents:**
1. **Scope of Testing** (In-Scope & Out-of-Scope)
2. **Test Approach & Types**
3. **Test Environments**
4. **Entry & Exit Criteria**
5. **Key Quality Risks & Dependencies**
6. **QA Metrics & KPIs**
7. **QA Effort Estimation Guidance**
---
### 1. Scope of Testing
To manage expectations and focus our efforts effectively, we must be very precise about what we will and will not test.
### **1.1. In-Scope**
Our testing will focus exclusively on the standalone bridge infrastructure and its direct user interface.
- **Smart Contracts:**
- The "Burn-and-Mint" logic on both Ethereum and Solana networks.
- Functionality for bidirectional asset transfers (ETH to SOL, and SOL to ETH).
- **Bridge Website Functionality:**
- The complete user flow for the **'Standard'** transfer mode.
- The complete user flow for the **'Gasless Destination'** transfer mode.
- Wallet connectivity for all specified wallets:
- **Ethereum:** MetaMask, Rabby, Rainbow.
- **Solana:** Phantom, Solflare, Backpack.
- Display of user balances for the four supported resource tokens: **Wood, Coal, Water, Gas**.
- All UI elements and validations as defined in the Functional Requirements (FR-1 to FR-20).
- **Non-Functional Requirements:**
- **Performance:** Website load speed, UI responsiveness, end-to-end transaction time, and concurrent user load.
- **Usability:** Cross-browser compatibility and accessibility (WCAG 2.1 AA).
- **Reliability:** System error handling and fund safety checks.
### **1.2. Out-of-Scope**
The following areas are explicitly outside the scope of our QA effort for this project.
- **Additional Blockchains:** We will not test bridging to or from any chain other than Ethereum and Solana.
- **NFT Bridging:** Testing is strictly limited to the four fungible resource tokens. NFT transfers are not covered.
- **Underlying Blockchain Performance:** Our tests will assume the Ethereum and Solana networks are stable and operational. We will not be testing the performance or reliability of the blockchains themselves.
- **"Age of Empires" Game Client:** We are dependent on the game client team but will not be testing the game itself, its UI, or the in-game integration that links to our standalone bridge website.
- **Third-Party Wallet Security:** We will test the *connection* to the specified wallets, but we are not responsible for testing the internal security or functionality of the third-party wallet extensions themselves.
---
### 2. Test Approach & Types
Now that our scope is defined, we'll outline *how* we'll test the features within it. We'll use a multi-layered approach to ensure comprehensive coverage, from the user interface down to the smart contracts.
### **2.1. Functional Testing**
This will form the core of our manual and automated testing efforts. We'll verify that every functional requirement in the PRD is met.
- **Wallet Connectivity:** Systematically test connecting, disconnecting, and switching between all supported wallets on both networks.
- **UI & Validation Testing:**
- Verify balance displays are accurate.
- Test input validation for transfer amounts (e.g., cannot enter more than balance, non-numeric inputs).
- Ensure the "Confirm Transaction" button is correctly enabled/disabled based on UI state.
- **End-to-End User Flow Testing:**
- Execute the complete user flow for **'Standard' mode**, including the `Approve`, `Burn`, and `Claim` steps, for both directions (ETH->SOL, SOL->ETH).
- Execute the complete user flow for **'Gasless Destination' mode**, verifying the aggregated fee calculation and automated minting step.
- Test all edge cases, such as zero-value transfers, transfers of the entire balance, and user-rejected transactions at each wallet prompt.
- **Transaction History:** Verify that completed transactions appear in the history log and that block explorer links are correct.
### **2.2. Compatibility Testing**
We'll ensure the bridge is accessible and functional for our entire user base as defined in the NFRs.
- **Browser Testing:** Execute key user flows on the latest two versions of Chrome, Firefox, Safari, Edge, and Brave to satisfy **NFR-4**.
- **Wallet Extension Testing:** Verify that UI interactions and transaction prompts work consistently across all specified wallet extensions, as different wallets can sometimes handle prompts differently.
### **2.3. Integration Testing**
This is crucial for a bridge. We need to test the communication points between our system's components and external services.
- **Frontend-to-Smart Contract:** Verify that UI actions correctly call the intended functions on the Ethereum and Solana smart contracts.
- **Smart Contract-to-Smart Contract (Cross-Chain):** We must verify the end-to-end result: a `burn` event on the source chain reliably results in a `mint` event on the destination chain with the correct parameters (amount, asset, recipient address).
- **Relayer Service Testing (for 'Gasless' mode):** Specifically test the reliability of the automated relayer that handles the minting on Solana, ensuring it's robust and handles potential network delays.
### **2.4. Performance Testing**
The PRD provides clear, testable performance requirements that we will validate.
- **Load Testing:** We will simulate 500 concurrent users initiating transactions to verify the system does not degrade, meeting **NFR-7**.
- **Frontend Performance:** Use tools like Google Lighthouse to measure website load and interaction times, ensuring we meet **NFR-1** (<3s load) and **NFR-2** (<200ms UI feedback).
- **Transaction Speed Benchmarking:** We will execute a statistically significant number of transactions to measure the end-to-end finality time, ensuring 95% of them complete in under 2 minutes, as per **NFR-3**.
### **2.5. Security Testing**
Given that this is a financial application holding user funds, security is our highest priority. Our testing will directly reflect the mitigation plan for **RISK-01**.
- **Third-Party Audits:** We will facilitate and review the results of a mandatory, comprehensive security audit from a reputable third-party firm before any mainnet deployment.
- **Penetration Testing:** We will conduct penetration tests on the public-facing website and backend infrastructure to identify common web vulnerabilities (e.g., XSS, DDoS).
---
### 3. Test Environments
To effectively execute the tests we've defined, we'll need a structured set of environments. This ensures that we can test thoroughly without impacting live users or interfering with development.
| Environment | Purpose | Blockchain Network | Key Characteristics |
| --- | --- | --- | --- |
| **Development** | Local developer testing & unit tests. | Local Fork (e.g., Anvil, Hardhat Node) | - Rapid iteration.
- Used by developers for initial feature validation. |
| **QA / Staging** | The primary environment for all formal QA activities. | **Ethereum Sepolia** & **Solana Devnet/Testnet** | - A stable, production-like deployment.
- Where all Functional, Integration, Regression, and Performance tests are run.
- Requires access to testnet faucets for all required assets. |
| **Production** | The live environment accessible to the public. | **Ethereum Mainnet** & **Solana Mainnet** | - Used for final smoke testing after a release.
- Real user funds are involved.
- All monitoring and alerting are active. |
---
### 4. Entry & Exit Criteria
To ensure a disciplined and high-quality testing process, we must define clear gates for when the QA phase begins and when it is considered complete.
### **4.1. Entry Criteria** (Ready for QA)
Testing will commence on a new build in the QA environment only when all of the following conditions are met:
- The development team has confirmed that all functional requirements are code-complete.
- The build has been successfully deployed to the QA/Staging environment.
- All developer-level tests (e.g., unit, basic integration) are passing.
- A formal hand-off with release notes has been provided to the QA team.
### **4.2. Exit Criteria** (Ready for Production)
The QA phase is complete and the application is "ready for release" when the following criteria are met:
- **Test Case Execution:** 100% of all planned test cases have been executed.
- **Test Case Success Rate:** At least 98% of all test cases are in a "Passed" state.
- **Defect Status:**
- There are **zero** outstanding Blocker or Critical severity defects.
- All High severity defects have been reviewed with a plan for resolution.
- **Performance KPIs:** The application meets the defined performance NFRs in the QA environment.
- **Security Audit:** The third-party security audit is complete, and all critical/high-severity findings have been addressed and verified.
---
### 5. Key Quality Risks & Dependencies
This section proactively identifies risks from a quality assurance perspective, building upon the project risks already identified in the PRD.
### **5.1. Key Quality Risks**
| Risk ID | Description of Risk | Likelihood | Impact | Mitigation Plan |
| --- | --- | --- | --- | --- |
| **Q-RISK-01** | **Test Environment Instability:** The public testnets (Ethereum Sepolia, Solana Devnet) are unreliable or go offline, blocking test execution. | Medium | High | 1. **Contingency Planning:** Identify backup testnets.
2. **Communication Protocol:** Establish a clear channel to diagnose if issues are with the app or the testnet.
3. **Flexible Scheduling:** Build buffer time into the test schedule to account for downtime. |
| **Q-RISK-02** | **Test Data Management:** The QA team runs out of testnet funds (ETH, SOL) or resource tokens, preventing further testing. | High | Medium | 1. **Automated Faucet Script:** Create a script to automate acquiring funds.
2. **Centralized Test Wallet Pool:** Maintain pre-funded QA wallets with sufficient assets.
3. **Token Minting Function:** Ensure an easy way to mint new test resource tokens on demand. |
| **Q-RISK-03** | **External Wallet Updates:** A third-party wallet (e.g., MetaMask) releases an update that breaks compatibility with our bridge. | Low | High | 1. **Pre-release Smoke Testing:** Perform a quick smoke test on the latest public versions of all supported wallets before release.
2. **Version Monitoring:** Stay informed about upcoming breaking changes from wallet providers. |
| **Q-RISK-04** | **Inaccurate Fee Estimation:** The 'Gasless Destination' mode's aggregated fee logic is flawed, leading to transaction failures or overcharging. | Medium | High | 1. **Extensive Test Cases:** Design tests to cover a wide range of network congestion scenarios.
2. **Monitoring & Alerting:** In production, implement monitoring to alert if the relayer's balance is depleting unexpectedly. |
### **5.2. Key Dependencies**
- **Game Deployment on Solana:** We are critically dependent on the game deployment team having a version of the game on Solana Testnet for us to validate that bridged assets are usable.
- **Marketing & Community Teams:** Our ability to conduct a successful open beta depends on the promotional and educational materials created by these teams.
---
### 6. QA Metrics & KPIs
To measure the effectiveness of our testing process and the quality of the product, we will track the following metrics.
- **Test Execution Metrics:** Test Case Execution Rate, Test Case Pass/Fail Rate.
- **Defect Metrics:** Defect Density, Defect Severity Distribution, Defect Leakage (number of bugs found in production).
- **Performance & Reliability Metrics (from PRD):**
- Bridge Transaction Success Rate (Goal: ≥ 99.5%)
- Average Transaction Confirmation Time (Goal: ≤ 2 minutes for 95% of transactions)
- Bridge & Server Uptime
---
### 7. QA Effort Estimation Guidance - TBD by 09.10
This framework should be used to build a collaborative and traceable estimate of the QA effort in **person-days (PD)**.
| Testing Type | Key Activities & Considerations | Estimated Effort (PD) |
| --- | --- | --- |
| **Test Case Design** | - Writing detailed test cases for all functional requirements (FR-1 to FR-20).
- Covering both 'Standard' and 'Gasless' modes, all wallets, and browsers.
- Designing edge cases and negative path scenarios. | |
| **Functional & UI Testing** | - Executing all manual test cases.
- Testing across all supported browsers and wallet extensions.
- Logging defects with clear steps to reproduce. | |
| **Integration Testing** | - End-to-end testing of the full transaction flow across both chains.
- Validating the relayer service for the 'Gasless' mode.
- Coordinating with the dev team to debug any cross-component issues. | |
| **Performance Testing** | - Scripting the load tests to simulate 500 concurrent users.
- Setting up the test environment and data.
- Executing load, stress, and benchmark tests.
- Analyzing results and creating a performance report. | |
| **Security Testing** | - Coordinating with the third-party security audit firm.
- Verifying fixes for all identified vulnerabilities.
- Performing internal penetration testing on the web application. | |
| **Regression Testing** | - Executing a defined suite of core test cases after every significant code change or bug fix. This effort is ongoing. | |
| **Test Environment Setup & Mgmt** | - Initial setup of QA wallets.
- Ongoing management of test data and testnet funds. | |
| **Total Estimated Effort** | | |