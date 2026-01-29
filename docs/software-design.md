Software Design Document (SDD)
# **1. Introduction**
## **1.1. Purpose and Scope**
This document provides a comprehensive technical blueprint for the "Age of Empires: Bridge to a Better World" project. The purpose of this SDD is to detail the architecture and design of a **Burn-and-Mint** token bridge connecting the Ethereum and Solana networks. This design will serve as the primary guide for the development, testing, and deployment teams.
The scope of this document covers the end-to-end system, including:
- **On-Chain Components:** Smart contracts on the Ethereum (Solidity) and Solana (Anchor) networks responsible for the burn and mint logic.
- **Off-Chain Services:** A trusted **Relayer** service for the automatic and manual bridging flows.
- **Frontend Application:** A standalone bridge website that serves as the primary user interface for all bridge operations.
The following are explicitly **out of scope** for this initial version:
- Support for any blockchains other than Ethereum and Solana.
- Bridging of any assets other than the four specified fungible resource tokens (Wood, Coal, Water, Gas).
- Direct player-to-player cross-chain swaps or any decentralized exchange (DEX) functionality.
---
## **1.2. Definitions, Acronyms, and Abbreviations**
| Term | Definition |
| --- | --- |
| **Burn-and-Mint** | The architectural model where tokens are destroyed (burned) on the source chain and an equivalent number of native tokens are created (minted) on the destination chain. |
| **Relayer** | A trusted off-chain service that monitors source chain events and submits authorized transactions to the destination chain on the user's behalf. |
| **PRD** | Product Requirement Document; the document outlining the business, user, and functional requirements for the project. |
| **RPC** | Remote Procedure Call; the protocol used by off-chain services to communicate with a blockchain node. |
---
# **2. Architectural Goals and Constraints**
## **2.1. Key Goals**
This section defines the primary quality attributes (architectural goals) that guide our design choices and the non-negotiable constraints the system must operate within. These are derived directly from the project's Product Requirement Document (PRD).
- **Security:** Security is the absolute top priority. The system must be designed to prevent the loss of user funds, unauthorized minting, and other attack vectors. The design must incorporate mitigations for critical risks, such as implementing an emergency pause function and undergoing a mandatory third-party security audit before mainnet deployment.
- **Performance:** The user experience must be fast and fluid to meet the expectations of gamers, especially those from the Solana ecosystem. The architecture must support:
- An end-to-end bridge transaction time of under 2 minutes for 95% of transactions (**NFR-3**).
- A responsive website UI, with interactions providing visual feedback in under 200 milliseconds (**NFR-2**).
- **Usability:** The bridge must be simple, intuitive, and inspire confidence, especially for non-technical users. Key usability goals are:
- Providing a "Gasless Destination" mode to reduce user friction (**FR-14**).
- Using clear, unambiguous language and guidance throughout the user flow (**NFR-5**).
- Ensuring the website is accessible and compliant with WCAG 2.1 Level AA standards (**NFR-6**).
- **Scalability & Reliability:** The system must be robust and dependable. It must maintain a minimum uptime of 99.5% (**NFR-7**) and be capable of supporting at least 500 concurrent users without performance degradation (**NFR-8**). Furthermore, the system must handle transaction failures gracefully, provide clear error messages, and ensure no funds are permanently lost due to a system fault (**NFR-9**).
---
## **2.2. Significant Constraints**
The design must operate within the following limitations:
- **Technology Stack:** The on-chain components are constrained to Solidity for the Ethereum network and Rust/Anchor for the Solana network.
- **Initial Scope:** The project is strictly limited to supporting only the Ethereum and Solana networks and the four specified fungible resource tokens (Wood, Coal, Water, and Gas).
- **Dependency on Game Logic:** The utility of this bridge is entirely dependent on the core "Age of Empires" game being deployed and functional on the Solana network by a separate team.
---
# **3. System Overview (C4 Level 1: System Context)**
This section treats our entire bridge as a single "black box" to illustrate how it interacts with its users and other systems in the ecosystem.
## **3.1. System Context Diagram**
[Link](https://www.plantuml.com/plantuml/png/bLFDRkCu3BxxARWvR5EWYR50JtjgamPxsM22_c2EWMApZX29CaHgqc8mxpwIehgDYnxcPbFwVaXzl65HNe8riBpUBXq9laZrbwR6X1PXBzBpltNjrN7UQTc7NM3qJRf6Cc-ShNkZAC5dBAtHktfvFTkaqjFw_zeg5lJrE_6yZpUhIhGOX8TN5hHGZk1Egyuh2y_Emss7u9vXPNljaU7H7P1WuNNROLLjqBEZQHH-HNy5aqt-cCIlM-YKHG_Y5V4pUg-f0qspL8L8v89laEUJopSErwDNuXBBYHs-bKgcQwqcdLfWKDI2TQJZ4OFi4NRvVkAgJerCaqf4ZRp_5wk9x35Yie_6Q2I974gWZLSQOSYz969tpbsejwiNcHwLCIX3lnSCttDbaisx8wE7E4SarevWYlDkVWLh5BLMVBY2pLwHE7kPvykwepIRF2ZLI4JmI0vblstsIbEaNqLJ7eE5XN7D8LUJwaEUPzqYYoQLI81GZiuViiWk-2HI1qgeB9VUSIp4pXIXn6WKgJ-JiPeaoIIvBqNIfHoM-v82METAJfzNJPxYwaLpee8UlTMSveWjDEN6wSKQHLaHFcVgJM_X0hNAlqwRVoBfn-oMo4ykuMS50ELtcXrlJuy-GkGO6kEEvnaf-HwPW1tA4IDsUA-KsZBJmAapbLzb5kkpt8LrBPfa_bTLNS0zcZnVtkkUg_WtBDaGlYT6ZjS_detj5tCyTfST5EomU6FqMf7gy7pV8YQ1oe8DUt-NbsUqD8N_dFLzTRoplV2m0qg2n_WRoqLaXFou1OlWYKkyu6_mg5e6_84a0yDdWhDqXvtLmbaPOtl8d7eTk5YKuDTKGuQNiPra95U0y5XCfHPkaDfWpMy0)
![image.png](attachment:2bfa34e7-8024-4aa3-bdda-f499ab8b09e7:image.png)
## **3.2. Diagram Summary and Interactions**
The diagram illustrates the primary relationships between the Token Bridge System and its external environment:
- **The Player** is the main actor who interacts with the system via their **Player's Wallet** to sign transactions.
- The Bridge Operator is the administrative user responsible for high-level monitoring and executing emergency procedures, such as pausing the bridge.
- The system is fundamentally dependent on both the **Ethereum** and **Solana Blockchains**, reading from and writing to them to execute transfers.
- A critical external dependency is the **Resource Minter Contract**, which the bridge must be authorized to call to create new tokens on the destination chain.
- The **Age of Empires Game** is an upstream system that will direct players to use the bridge's functionality.
---
# **4. High-Level Design (C4 Level 2: Container View)**
This section zooms into the "Token Bridge System" to show its main building blocks or "containers."
### **4.1. Container Diagram**
[Link](https://www.plantuml.com/plantuml/uml/TPJFRzfA4CVl_YlcSGb80Uj9ERrJW4GlgPAK0csEqNezs5liNMjdJ8Ag_k_T7s3YaDvsHZFVp-xCrxuc5fRRkeBvrSlSQ1PAeqt-KLfMROvGCZVqNvfQyJef59TjrX9QwGfHyqIQEcqgeRt0c3YlL9REhyOBd_h--93MWXXj-bvwqhZQ96755KANXHib2Yjgs1WBQxD53JEhyW9XjIV6EaaMQCdeeQFjqLx2O14E0tUQGY5gjC1MQDgWjKeNeFJOPy4YcTPAfCbWb4Ijbzit7YANBx9qR2TmooLQR6kOLKPkGxPVJARgYbUc4bhyjRHMciFzbWSmF8PCUAeLabtviNvcMfqBkn_AVrt39wyUZE1N0W2dEGsf4Qxs6JEODiqWS9ne-eHlFFb9Fh4k4VoE870tGc8OgjAAbM0_6w5py7VPkg2RMXXGdvMv4jIvqvp54wpGxfJ4mFdVG0hBbjW7TqwpGW9fB49b2YKl8LeeC4g49OQ51VYzpl4DxHdn9XlccSV58Tm85faWz8258Iuihhuz-6Z5ZaFnxaAoCXfAHIwv3_gDDHA9C0VSeMR8dT0PB5hWi1LwRuFvCHbGfbAvuhq_prgh7TKlYW88QyKK8GH6mr7Y74Qcwi6YZVeeFqn8OQfbQOApVmZ75em4DHA90YELhIeAj2wh3joevgc_a-GYpDeFXKhLKEAYxhE9zhcFNZZ8xHI-qia7BXPmjrulLaukD8UcanaUnHO9fejxaAAg28QXEFso-leqEhPqrNaMFPfJ-cmLzvSM5kDQUXsdBpCsTlFTM5F3q6F6oyLyzB6lzv6sMQsuntA1wNU7zhu9Ul07jKC_tGZwkC4GdbVsfltHOUlZuYwouF0BsBGwtExyCJrOzo1IXSRyP0Ssdz-k-mtDmuhOXCp1klwQrmxJrjKV)
![image.png](attachment:ca4ccf3f-f6ec-46ee-aab8-f7bb851c77ac:image.png)
### **4.2. Container Descriptions**
- **Web App:** A client-side, single-page application (SPA) running in the player's web browser. It is the primary interface for all user interactions with the bridge.
- **Backend Services:** A server-side application that acts as the core off-chain engine for the bridge. It contains logic for the **Relayer**, which monitors on-chain events, securely signs minting messages, and submits transactions to the destination chain for the automated flow.
- **Bridge Database:** A relational database that provides persistent storage for the Backend Services, primarily for transaction history and replay protection.
- **Ethereum Contracts:** The smart contracts on Ethereum that handle the burning of tokens and the emission of events for the off-chain services to process.
- **Solana Contracts:** The smart contracts on Solana that handle the verification of relayer messages and the authorized minting of tokens.
---
# **5. Detailed Design (C4 Level 3: Component View)**
This section zooms into the **Backend Services** container to break down its internal components and their responsibilities.
## **5.1. Backend Services**
### 5.1.1 Component Diagram
[Link](https://editor.plantuml.com/uml/ZLLDSzf84BtpAtevREGg0uVajASGm1LdJI9RzkRe6ac3c6GqGwP7s2IL_vxk5a8OV5Wke5P_l7wlktcFKONOr7Rmbt65RKeDwnWt-Cza4jJJk39ntUGDwb1u5xMBuyBNaurLZcD664jhyiditIXbqyFoPb8hZ3gGwN564Seu7SORpZzu0tEzecU8QmsgY3uWA5S2xYYYna6g0tgNSB5B63xGrv2-fy06y2i9kyw-Z1PB801nvKCz7buCCWb_N3p7f6Wm-j8ezwWs1YburXbWcbuZfvjvutA5-XB-zJMXQzX8iJeuPO4gRKsX4IWvjDbsWZ46HSpePrqqqNXtKhT4BZOtn1OboKpbL6o2XgnDTro2Vo-LKnKLAVS1s0MqTM_IBrCeVT7Kn3TogQxM1z-uKeLTaWV_rDFq1k53QnXUmAy1qEV0VR8A8bn9ldlohlOMI7s8BQBF-ZcElo5u1_-Hr5gCQV1RKn8e9bv4C1GNLghG3EhtEQnEbhvMkhT0ClsQNRm2BrV5znQTCUX7-qT8PhxdxwA5YF5JnWWNisnofKAbeZ3xaVInXBBW21fLIei8rbUck6JP8UWV3GMJHAoaD5AB0imlT_8IKTGivhq8lkW4xw10Sh_8Zl4iJH4yzZeJQJG_gDlHRWU6AUHqU5uCPKmpUXrrjODhL-fduwhZoVbVXMXIUNms90-nhHmXBLLKPmNdULBc7EqnLa5djpSm9p_U24vwDy-6WaUoAMj1RJRM54euu8oNq9u91YcCir4W6CQkonSOQXs3ASxxlcrqevFw1vTKUMxYybPslLO_gKxxqEcgSEUADSsiRn2--RmbTalQKNf4LH6Kr_h4jvJaobWQ8sg7v9REtXxrnwCmQZRMapObM5tHBhxOkzydHojeAqpWscmGSXsVj7RoHbkP9XpSQRk_O4UBHqkAb8xVzTP-yfVgEw7XKPqHvNAcFjxVfnblFiSSF4MwEwrAd7mDXkTAreGLtAS_k4ht3z8RJYG4c0iyzMjFLtUHiluIROrYIAV-ebdQvDRWchpkTAwiIFt9vzW1bXKwEyQBRXbajquhICn9zYdDMOI_ZweiMFT37TcUipfjjtpSLjuQB_IS59F0SpRJez7Taohk3Aiz2tDjpPR-fyuRx_nwMG--RHi7w9rdk_klPEoRV4-PvBzJFdy0)
![image.png](attachment:de97daab-8a87-479c-984e-d6e9f1addd66:image.png)
### **5.1.1. Component Description**
- **API Gateway:** The single entry point for all requests from the Web App. It routes requests to the `History Service` for transaction lookups and to the `Transaction Signer` to fetch signatures for the manual claim flow.
- **Ethereum Monitor:** Continuously watches the Ethereum contract for `bridge` events . After a safe number of block confirmations, it writes the validated event data to the Bridge Database.
- **Transaction Signer:** A highly secured component whose sole responsibility is to sign minting messages. It takes validated event data, constructs the message for the Solana contract, and signs it with the relayer's private key. It provides these signatures to both the `Solana Submitter` (for the automated flow) and the `API Gateway` (for the manual flow).
- **Solana Submitter:** This component takes the signed message and submits it to the Solana contract **for the automated "Gasless" flow only**. It monitors the transaction and updates the status in the database.
- **History Service:** Exposes an API endpoint that the Web App can call to retrieve a user's past and pending transactions by querying the Bridge Database.
## **5.2. Web App**
### 5.2.1 Component Diagram
![image.png](attachment:849257ab-153b-4284-8673-1514c90f940d:image.png)
### 5.2.2. Component Description
This section breaks down the internal structure of the **Web App** container.
- **UI Components:** A library of reusable React components responsible for rendering the user interface. This includes views for wallet connection, token selection, amount input, transaction status display, and the historical log.
- **Wallet Connection Service:** A dedicated module for managing connections to user wallets. It will use libraries like `ethers.js` for Ethereum and `@solana/wallet-adapter` for Solana to handle various wallet providers and encapsulate connection logic.
- **State Management Service:** A centralized store (e.g., using Zustand or Redux) that manages the global state of the application. This includes the user's connection status, wallet addresses, token balances, and the state of the current transfer operation.
- **API Client Service:** This component is responsible for all communication with the **Backend Services**. It handles fetching transaction history and requesting Merkle proofs for the fallback flow, abstracting the API calls away from the UI components.
- **Blockchain Service:** This service contains the logic for interacting directly with the smart contracts. It is responsible for formatting and sending transactions to the user's wallet for signing, such as the `approve` and `burn` calls on Ethereum or the `claimWithProof` call on Solana.
---
## **5.3. Smart Contracts**
This section details the key components and modules within the **Ethereum and Solana Contracts**.
### 5.3.1. Ethereum Bridge
**Component Diagram**
![image.png](attachment:76958a4f-67dd-4fa7-9d2a-6780b79a25cc:image.png)
**Component Description**
- **Token Handler:** Contains the logic for interacting with the ERC-20 resource tokens. It securely handles the `transferFrom` call to pull tokens from the user after they have given approval, ensuring the correct amount is taken before burning.
- **Burn Logic:** The core function of the contract. It executes the token burn and emits the detailed `Bridged` event, which serves as the source of truth for the off-chain relayer.
- **Access Control & Pausable Module:** Implements administrative controls, likely using OpenZeppelin's well-audited libraries. It restricts privileged functions (like pausing the contract or changing fees) to an authorized multi-sig wallet and provides the emergency-stop functionality.
**Contract Logic (Pseudocode)**
The primary role of the Ethereum contract is to securely burn a user's tokens and emit a verifiable event that the off-chain services can process.
```
// === Contract State ===
// Address of the admin (a multi-sig wallet)
// Boolean flag: isPaused
// Address of the authorized relayer (for the reverse flow)
// Map of addresses: supportedTokens (the token whitelist)
// Map of signatures: processedSignatures (replay protection for the reverse flow)
// ==========================================
// Primary User-Facing Function: bridge() (ETH -> SOL)
// ==========================================
FUNCTION bridge(tokenAddress, amount, destinationSolanaAddress, fee):
// Use a re-entrancy guard to prevent this function from being maliciously called back into itself.
USE REENTRANCY_GUARD
// 1. === PRE-CONDITION CHECKS ===
REQUIRE(isPaused == FALSE, "Bridge is currently paused")
REQUIRE(supportedTokens.contains(tokenAddress), "Token is not supported")
REQUIRE(amount > 0, "Amount must be greater than zero")
// 2. === INTERACTIONS ===
// Pull and burn the user's tokens. This fails if the user hasn't approved them.
CALL token.burnFrom(user_address, amount)
// Transfer the fee (sent with the transaction) to the bridge owner to fund the relayer.
IF fee > 0 THEN
TRANSFER fee TO owner_address
ENDIF
// 3. === OUTPUTS ===
// Emit the event for the off-chain relayer to process.
EMIT Bridged(
sourceTxHash: transaction_hash,
sourceAddress: user_address,
destinationAddress: destinationSolanaAddress,
token: tokenAddress,
amount: amount
)
ENDFUNCTION
// ==========================================
// Relayer-Facing Function: claim() (SOL -> ETH)
// ==========================================
FUNCTION claim(sourceSolanaSignature, destinationAddress, tokenAddress, amount, relayerSignature):
USE REENTRANCY_GUARD
// 1. === PRE-CONDITION CHECKS ===
REQUIRE(isPaused == FALSE, "Bridge is currently paused")
REQUIRE(processedSignatures.contains(sourceSolanaSignature) == FALSE, "Transaction already processed")
// Create a unique message hash from the transaction details.
message = HASH(sourceSolanaSignature, destinationAddress, tokenAddress, amount)
// Verify the signature was created by the authorized relayer.
REQUIRE(verify_signature(message, relayerSignature, relayerAddress) == TRUE, "Invalid signature")
// 2. === STATE CHANGES ===
// Mark the transaction as processed to prevent replays.
processedSignatures.add(sourceSolanaSignature)
// 3. === INTERACTIONS ===
// Mint the new tokens to the user's Ethereum wallet.
// This requires the token contract to have a mint function the bridge can call.
CALL token.mint(destinationAddress, amount)
ENDFUNCTION
// ==========================================
// Admin Functions
// ==========================================
FUNCTION addToken(tokenAddress):
REQUIRE(caller == adminAddress, "Not authorized")
supportedTokens.add(tokenAddress)
ENDFUNCTION
FUNCTION setRelayer(newRelayerAddress):
REQUIRE(caller == adminAddress, "Not authorized")
relayerAddress = newRelayerAddress
ENDFUNCTION
FUNCTION setPaused(isPaused):
// Only the admin wallet can call this
REQUIRE(caller == adminAddress, "Not authorized")
isPaused = isPaused
ENDFUNCTION
```
### **5.3.2. Solana Bridge**
**Component Diagram**
![image.png](attachment:bc1752ac-9b34-4386-9419-c97f578955ba:image.png)
**Component Description**
- **Signature Verifier:** A component responsible for the cryptographic verification of messages submitted by the relayer. It recovers the signer's public key from the message and checks it against the authorized key stored in the contract's state.
- **Replay Protection Module:** Manages the on-chain ledger of processed Ethereum transaction hashes to prevent replay attacks. Before processing any claim, it checks if the source transaction hash has already been used.
- **Minting CPI Invoker:** A crucial component that makes a Cross-Program Invocation (CPI) to the external `Resource Minter Contract`. This component is responsible for ensuring that the bridge can securely and correctly call the minter to issue new tokens to the player.
**Solana Bridge Contract Logic (Pseudocode)**
The Solana contract's main job is to verify claims from the relayer and then make an authorized call to the `Resource Minter Contract`.
```
// === Contract State ===
// Public key of the authorized relayer (for ETH -> SOL flow)
// Address of the admin (a multi-sig wallet)
// Boolean flag: isPaused
// ==========================================
// Function: claim() (ETH -> SOL)
// Called by the relayer to complete a transfer to Solana.
// ==========================================
FUNCTION claim(source_tx_hash, amount, token_mint, signature):
// 1. === CHECKS ===
REQUIRE(bridge_is_paused == FALSE, "Bridge is currently paused")
REQUIRE(amount > 0, "Amount must be greater than zero")
// Check the previous instruction in the transaction was a valid signature verification.
VERIFY_SIGNATURE_VIA_INSTRUCTIONS_SYSVAR(message, signature, relayer_pubkey)
// 2. === EFFECTS ===
// Replay protection: Initialize a new, unique account (PDA) derived from the source_tx_hash.
// The transaction will fail if an account with this address already exists.
INITIALIZE_ACCOUNT ProcessedTransaction(seeds = [source_tx_hash])
EMIT TokensClaimed(source_tx_hash, destination_address, amount)
// 3. === INTERACTIONS ===
// If the user doesn't have an account for this token, create one for them.
IF user_token_account_does_not_exist THEN
CREATE_ASSOCIATED_TOKEN_ACCOUNT(for_user, for_token)
ENDIF
// Mint tokens by calling the SPL Token Program, signing with the bridge program's own PDA authority.
CALL_SPL_TOKEN_PROGRAM.mint_to(
destination: user_token_account,
amount: amount,
authority: this_program.mint_authority_pda
)
ENDFUNCTION
// ==========================================
// User-Facing Function: burn() (SOL -> ETH)
// ==========================================
FUNCTION burn(destination_ethereum_address, amount):
// 1. === CHECKS ===
REQUIRE(bridge_is_paused == FALSE, "Bridge is currently paused")
REQUIRE(amount > 0, "Amount must be greater than zero")
REQUIRE(destination_ethereum_address is a valid format, "Invalid destination address")
// 2. === EFFECTS ===
// Get/create a state account that tracks the user's burn count.
user_burn_state = GET_OR_CREATE_ACCOUNT(seeds = [user_key, token_mint_key])
// Replay protection: Create a new PDA for this burn, using the burn_count as a nonce.
INITIALIZE_ACCOUNT BurnedTransaction(seeds = [user_key, token_mint_key, user_burn_state.burn_count])
// Increment the user's burn counter for their next transaction.
user_burn_state.burn_count += 1
EMIT TokensBurned(source_address, destination_ethereum_address, amount)
// 3. === INTERACTIONS ===
// Burn the user's tokens by calling the SPL Token Program.
CALL_SPL_TOKEN_PROGRAM.burn(
source: user_token_account,
amount: amount,
authority: user_who_is_signing
)
ENDFUNCTION
// ==========================================
// Admin Functions
// ==========================================
FUNCTION initialize(relayer_pubkey):
bridge_state.authority = new_authority
bridge_state.relayer = relayer_pubkey
bridge_state.paused = FALSE
ENDFUNCTION
FUNCTION set_paused(is_paused_bool):
REQUIRE(caller == bridge_state.authority, "Not authorized")
bridge_state.paused = is_paused_bool
ENDFUNCTION
FUNCTION update_relayer(new_relayer_pubkey):
REQUIRE(caller == bridge_state.authority, "Not authorized")
bridge_state.relayer = new_relayer_pubkey
ENDFUNCTION
```
### 5.3.3. **On-Chain Data Structures**
**Ethereum Contract: `Bridged` Event**
The Ethereum `Bridge` contract must emit a detailed event upon a successful `bridge` operation. This event is the primary source of truth for all off-chain services.
```solidity
event Bridged(
bytes32 indexed sourceTxHash, // The hash of this transaction
address indexed sourceAddress, // The player's address on Ethereum
string destinationAddress, // The player's destination address (e.g., Solana address)
address indexed token, // The address of the resource token being bridged
uint256 amount, // The amount of tokens burned
uint256 timestamp // The block timestamp of the burn event
);
```
**Solana Contract: Key State**
The Solana `Bridge` contract needs to maintain several key pieces of state to operate securely:
- **Authorized Relayer Public Key:** Stores the public key of the single trusted relayer authorized to submit minting messages. This is the address used to verify signatures.
- **Processed Bridged Hashes:** A mapping or set that stores the `sourceTxHash` of every Ethereum `bridge` transaction that has already been successfully processed. This is the primary mechanism for preventing replay attacks.
## 5.4. Backend API Endpoint Definitions
This section defines the API contract between the **Web App** and the **Backend Services**.
---
### **5.4.1. GET** `/api/v1/history`
This endpoint fetches a paginated list of a user's past bridge transactions, which is used to populate the "Transaction History" log in the user interface.
- **Protection**: `Public` `Rate Limited`.
- **Query Parameters**:
- `address` (string, required): The user's wallet address (e.g., `0x...` or a Solana address).
- `page` (integer, optional): The page number for pagination.
- `limit` (integer, optional): The number of records per page.
- **Example Response**:
```json
{
"data": [
{
"sourceTxHash": "0xabc...",
"destinationTxHash": "z1x2...",
"status": "COMPLETED",
"direction": "ETH_TO_SOL",
"tokenSymbol": "WOOD",
"amount": "1000",
"createdAt": "2025-09-30T14:30:00Z"
}
],
"pagination": {
"totalRecords": 1,
"totalPages": 1,
"currentPage": 1
}
}
```
---
### **5.4.2. GET** `/api/v1/transactions/:sourceTxHash`
This endpoint retrieves the real-time status and details of a single bridge transaction, identified by its unique source chain transaction hash. The Web App will poll this endpoint to show the user the status of an in-progress transfer.
- **Protection**: `Public` `Rate Limited`.
- **URL Parameters**:
- `sourceTxHash` (string, required): The transaction hash of the "burn" event on the source chain.
- **Example Response (In Progress)**:
When the transaction is still being processed by the backend, the `claimPayload` will be `null`.JSON
```json
{
"status": "PROCESSING",
"sourceTxHash": "0xabc...",
"claimPayload": null
}
```
- **Example Response (Ready for Manual Claim)**:
For the "Standard" flow, once the backend has signed the message, the status is updated and the `claimPayload` is populated. The Web App uses this payload to initiate the final claim transaction.JSON
```json
{
"status": "READY_FOR_CLAIM",
"sourceTxHash": "0xabc...",
"claimPayload": {
"message": "...",
"signature": "0x..."
}
}
```
# **6. Data Design**
This section details the key data structures for the bridge. The design prioritizes data integrity, auditability, and query performance for the primary user workflows.
## 6.1. Data Model Analysis and Justification
After careful consideration, a **single, denormalized `bridge_transactions` table** is the optimal design choice for this system's off-chain persistence.
- **Rationale:** The primary function of the database is to track the linear lifecycle of individual transfers. The most frequent queries will be lookups by wallet address (for the user history feature) or by transaction hash (for status updates). A more complex, normalized schema with separate tables for chains, tokens, or statuses would introduce unnecessary `JOIN` complexity and performance overhead for these simple, critical queries. This single-table approach ensures maximum performance and simplicity for our core use case.
## 6.2. Entity-Relationship Diagram (ERD)
This diagram represents the single, central data entity used for tracking all bridge transfers.
```mermaid
erDiagram
bridge_transactions {
UUID id PK "Primary Key"
bridge_directions bridge_direction "e.g., 'ETH_TO_SOL'"
transaction_statuses status "Current transfer state"
VARCHAR source_address "Player's source wallet address"
VARCHAR destination_address "Player's destination wallet address"
VARCHAR source_token_address "Token contract on source chain"
VARCHAR token_symbol "e.g., 'WOOD'"
NUMERIC amount_bridged "Quantity of tokens transferred"
NUMERIC fee_amount "Fee collected by the bridge"
VARCHAR source_tx_hash "Burn transaction hash (Unique)"
VARCHAR destination_tx_hash "Mint transaction hash (Unique)"
TEXT error_message "Details if the transaction fails"
TIMESTAMPTZ created_at "Timestamp bridge event detected"
TIMESTAMPTZ completed_at "Timestamp mint completed"
}
```
---
## 6.3. Off-Chain Schema: `bridge_transactions` Table
This is the central table used to track the lifecycle of every bridge transfer. It is designed to be the single source of truth for the state of any given transaction.
| Column Name | Data Type | Description |
| --- | --- | --- |
| `id` | `UUID` | **Primary Key.** A unique identifier for the bridge transaction record. |
| `bridge_direction` | `bridge_directions` (ENUM) | A composite ENUM defining the transfer path for easy querying (e.g., `'ETH_TO_SOL'`). |
| `status` | `transaction_statuses` (ENUM) | The current state of the transfer (e.g., `PENDING_CONFIRMATION`, `PROCESSING`, `COMPLETED`, `FAILED`). |
| `source_address` | `VARCHAR(66)` | The player's address on the source chain. |
| `destination_address` | `VARCHAR(44)` | The player's address on the destination chain. |
| `source_token_address` | `VARCHAR(66)` | The address of the token contract on the source chain. |
| `token_symbol` | `VARCHAR(10)` | The symbol of the token (e.g., |
| `amount_bridged` | `NUMERIC` | The quantity of tokens burned by the user to be minted on the other side. |
| `fee_amount` | `NUMERIC` | The quantity of tokens paid by the user as a fee for the relayer service. |
| `source_tx_hash` | `VARCHAR(66)` | The transaction hash of the burn on the source chain. **Must be unique.** |
| `destination_tx_hash` | `VARCHAR(88)` | The transaction hash of the mint on the destination chain. **Must be unique.** |
| `error_message` | `TEXT` | Stores details if the transaction fails. |
| `created_at` | `TIMESTAMPTZ` | Timestamp when the bridge event was detected and saved. |
| `completed_at` | `TIMESTAMPTZ` | Timestamp when the mint was successfully completed. |
**PostgreSQL ENUM Type Definitions**
For data integrity, the `status` and `bridge_direction` columns should be implemented using custom `ENUM` types in PostgreSQL.
```sql
CREATE TYPE transaction_statuses AS ENUM (
'PENDING_CONFIRMATION', -- Bridge detected, waiting for finality
'PROCESSING', -- Bridge tx finalized, relayer is signing/submitting
'READY_FOR_CLAIM', -- Signature is ready for manual claim
'COMPLETED', -- Mint successful on destination
'FAILED' -- Transfer failed, will not be retried
);
CREATE TYPE bridge_directions AS ENUM (
'ETH_TO_SOL',
'SOL_TO_ETH'
);
```
---
## 6.4. Notes on Indexing
For the system to be performant, especially the user-facing history service, the following database indexes are
**essential**:
- A **unique index** on `source_tx_hash` to programmatically enforce replay protection at the database level.
- An index on `(source_address, created_at DESC)` to allow for fast lookups of a user's transaction history.
- An index on `(destination_address, created_at DESC)` for the same reason, but for reverse transfers.
- An index on the `status` column to allow operators to quickly find all pending or failed transactions for monitoring purposes.
---
# **7. Key Workflows**
This section outlines the step-by-step sequence of events for the primary and fallback transaction flows.
---
## **7.1. Primary Flow: "Gasless Destination" Transfer via Relayer**
This is the default, automated flow designed for the best user experience. The user pays all fees on the source chain, and the relayer handles the destination chain transaction.
- **1. User Initiation (Web App):**
- The Player connects their source Ethereum wallet to the Web App.
- They select the "Gasless Destination" mode.
- They select the resource token and amount to bridge.
- They paste their destination Solana wallet address into the input field.
- The Player clicks "Confirm Transaction" and reviews the final summary, which includes the aggregated transaction fees.
- **2. Source Chain Bridge (Ethereum):**
- The Player's Ethereum wallet prompts for two transactions:
1. An `approve` transaction to allow the bridge contract to spend the specified token amount.
2. A `bridge` transaction, which executes the burn function on the Ethereum bridge contract.
- The Ethereum bridge contract burns the tokens and emits a `Bridged` event containing all transfer details.
- **3. Off-Chain Processing (Backend Services):**
- The `Ethereum Monitor` component detects the `Bridged` event.
- It waits for a predefined number of block confirmations to ensure the transaction is final and safe from reorgs.
- After finality, it writes the event details to the `transactions` table in the database with a `PROCESSING` status.
- The event is passed to the `Transaction Signer`.
- The `Transaction Signer` constructs a unique, replay-protected message (containing the source transaction hash, recipient, amount, etc.) and signs it with the authorized relayer private key.
- The signed message is passed to the `Solana Submitter`.
- **4. Destination Chain Mint (Solana):**
- The `Solana Submitter` sends a transaction containing the signed message to the Solana bridge contract's `claim` function.
- The Solana bridge contract verifies two things:
1. That the signature corresponds to the authorized relayer's public key.
2. That the `sourceTxHash` from the message has not been processed before.
- Upon successful verification, the contract calls the external `Resource Minter Contract`.
- The `Resource Minter Contract` mints the specified amount of native resource tokens directly to the Player's destination address.
- The `Solana Submitter` confirms the transaction's success on-chain.
- **5. Finalization:**
- The `Solana Submitter` updates the transaction's status in the database to `COMPLETED` and records the destination transaction hash.
- The Web App UI, which has been polling for status updates, shows the transfer as successful.
### **Sequence Diagram: Primary Relayer Flow**
![image.png](attachment:58b2b596-8ad6-46f8-b32e-1132e59c519b:image.png)
## 7.2. Standard Flow: Manual Claim via Signature
This flow provides a balance between speed and user control. The user initiates the bridge, our backend provides a signature nearly instantly, and the user is responsible for submitting the final claim transaction on the destination chain.
1. **User Initiation (Web App):**
- The Player connects their source (Ethereum) and destination (Solana) wallets.
- They select the "Standard" transfer mode, the resource, and the amount .
2. **Source Chain Burn (Ethereum):**
- The Player approves and signs the `bridge` transaction in their Ethereum wallet.
- The Ethereum bridge contract burns the tokens and emits a `Bridged` event.
3. **Off-Chain Processing (Backend Services):**
- The `Ethereum Monitor` detects the event, waits for finality, and writes the details to the database .
- The event is passed to the `Transaction Signer`, which creates a unique, cryptographically signed message for the mint . The signature is stored.
4. **User Claim (Web App & Solana):**
- The Web App UI updates to show the transaction is "Ready to Claim".
- The Player clicks "Claim". The Web App makes an API call to our backend, requesting the signature for this specific transaction.
- The backend returns the pre-signed message.
- The Web App prompts the Player's Solana wallet to submit a transaction containing this signed message to the Solana bridge contract's claim function. The user pays the gas fee in SOL.
5. **Destination Chain Mint (Solana):**
- The Solana bridge contract verifies that the message was signed by the authorized relayer and that the transaction has not been processed before .
- Upon success, it calls the `Resource Minter Contract` to mint the tokens to the Player's destination address .
6. **Finalization:**
- The Web App UI shows the transfer as successful.
### Sequence Diagram: Standard Claim Flow
![image.png](attachment:ade68e8d-e592-4f3c-a664-767ff06a36f4:image.png)
# 8. Key Security Mechanisms
This section details the critical security mechanisms and best practices that are foundational to the bridge's design. These are non-negotiable and are designed to protect user funds and maintain the integrity of the system.
## **8.1. Relayer Private Key Management**
The private key for the **Transaction Signer** component is the most sensitive secret in the system. Its compromise would allow an attacker to authorize malicious mints.
- **Mechanism**: The private key will **never** be stored in plain text in environment variables, configuration files, or the database. Instead, it will be managed by a dedicated, cloud-native Key Management Service (KMS), such as AWS KMS or Google Cloud KMS.
- **Implementation**: The **Transaction Signer** component will be granted a tightly-scoped IAM role allowing it only to request signing operations from the KMS. The key itself never leaves the secure hardware security module (HSM) of the cloud provider. The application will send the transaction data to be signed to the KMS API and will receive back only the resulting signature.
## **8.2. Replay Attack Prevention**
A replay attack involves an attacker re-submitting a valid, completed transaction to receive a duplicate mint of tokens. Our design incorporates two layers of defense against this.
- **On-Chain Protection**: The **Solana Contract** will maintain a persistent mapping that stores the `sourceTxHash` of every successfully processed bridge transaction. Before processing any claim, the contract will check if the given `sourceTxHash` already exists in this mapping. If it does, the transaction is rejected, making it impossible to process the same burn event more than once.
- **Database-Level Protection**: As a secondary safeguard, the `source_tx_hash` column in the off-chain `bridge_transactions` table will have a **unique index**. This programmatically prevents our backend from ever processing or signing the same source transaction twice, even in the event of an unlikely race condition.
## **8.3. Emergency Pause (Circuit Breaker)**
To protect the system in case a critical vulnerability is discovered, the contracts will include an emergency pause functionality, as outlined in the risk mitigation plan.
- **Mechanism**: Both the **Ethereum Contract** and the **Solana Contract** will contain a `paused` state variable (a boolean). All primary functions that move funds (`bridge` on Ethereum, `claim` on Solana) will check this variable first. If `paused` is true, the function will revert, effectively halting all bridge activity.
- **Control**: The ability to change the `paused` state will be restricted to a single "admin" address. This admin address will **not** be a standard user wallet. It will be a **multi-signature wallet** (e.g., Gnosis Safe), requiring M-of-N signatures from a council of trusted Bridge Operators to execute any administrative action. This prevents a single point of failure and ensures that no single individual can unilaterally halt or un-halt the bridge.
### **8.4. Transaction Finality (Re-Org Protection)**
Blockchains can undergo short-term reorganizations ("re-orgs") where blocks are altered. To prevent the bridge from acting on a transaction that might later be reversed, we will wait for block finality.
- **Mechanism**: The **Ethereum Monitor** service will not act on a `Bridged` event the moment it sees it. Instead, it will wait for a safe number of subsequent blocks to be confirmed on top of the block containing our transaction.
- **Implementation**: We will configure a confirmation threshold (e.g., 15 blocks for Ethereum) before the monitor considers the transaction final and writes it to the database for processing. This ensures the burn transaction is effectively irreversible, safeguarding against financial loss due to re-orgs.
# **9. Infrastructure**
‣
# 10. Design Rationale
This section documents the key architectural decisions made for the "Age of Empires Token Bridge," including the alternatives considered and the reasoning behind the final choice. This serves as a critical reference for future development and maintenance.
## 10.1. Bridge Model: Burn-and-Mint vs. Lock-and-Mint
- **Decision:** We have chosen a **"Burn-and-Mint"** model for transferring assets between chains.
- **Alternatives Considered:** A "Lock-and-Mint" model, where tokens on the source chain (e.g., Ethereum) are locked in a smart contract, and a corresponding "wrapped" token (e.g., wWood) is minted on the destination chain.
- **Rationale:** This decision was driven by two core requirements from the PRD:
1. **Enhanced Security:** The "Burn-and-Mint" approach avoids creating a single, massive pool of locked assets on one chain, which can be a high-value target for exploits. This directly addresses the security risks mentioned in the PRD.
2. **Native Asset Parity:** The PRD requires that a resource like 'Wood' be treated as the same fungible token on all networks. This model ensures that the 'Wood' token on Solana is indistinguishable from the 'Wood' token on Ethereum from the user's perspective, preventing economic fragmentation and user confusion associated with "wrapped" assets.
## 10.2. Primary Transfer Flow: Trusted Relayer vs. Alternatives
- **Decision:** We have chosen a trusted **off-chain Relayer service** as the core mechanism for processing all transfers.
- **Alternatives Considered:**
1. A fully trust-minimized approach using light clients on-chain to verify transactions from the opposing chain.
2. A system that *only* offers a manual claim process, forcing the user to pay gas on both chains for every transfer.
- **Rationale:** The choice of a Relayer was made to prioritize the **Usability** goal.
- **Reduced User Friction:** The Relayer is essential for the automated **"Gasless Destination"** feature, which allows a user to pay all fees on the source chain. This is a critical feature for onboarding new users from the Solana ecosystem, who are characterized as being less tolerant of economic friction .
- **Mitigation via Manual Claim:** While the Relayer is a centralized component, we mitigate the risk of its automated submission process failing by including a **manual, signature-based claim flow**. This ensures that if the automated transaction submission fails for any reason (e.g., temporary network congestion, relayer gas issues), the user is not stuck. They can proactively request the valid, signed message from our backend and submit the transaction themselves. This provides a robust recovery path for common operational issues and gives users greater control.
## 10.3. Technology Stack Selection
- **Decision:** We have selected a technology stack consisting of **Solidity** (Ethereum) and **Rust/Anchor** (Solana) for on-chain components, a high-performance language like **Go or Rust** for the off-chain backend services, and **PostgreSQL** for the database.
- **Alternatives Considered:**
- **Backend:** Node.js (TypeScript) for the backend services.
- **Database:** A NoSQL database like MongoDB.
- **Rationale:** The stack was chosen to directly support our primary architectural goals:
- **On-Chain (Solidity/Anchor):** These are the industry-standard and most battle-tested languages for their respective blockchains, which is a non-negotiable requirement for meeting our **Security** goal.
- **Backend (Go):** This compiled, statically-typed languages was chosen for their exceptional performance and first-class support for concurrency. This is a perfect fit for our `Ethereum Monitor` and `Solana Submitter` components, which need to be highly reliable and efficient, directly supporting our **Performance (NFR-3)** and **Scalability (NFR-8)** goals.
- **Database (PostgreSQL):** A relational database was chosen for its proven reliability and strict ACID compliance. This is critical for our `Bridge Database`, which needs to maintain a perfectly consistent state of all transfers to prevent errors and replay attacks. This choice strongly supports our **Reliability** and **Security** goals.