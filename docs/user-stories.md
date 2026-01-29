Product Backlog Single-Page
# Epic-001: Wallet & Account Management
**1. Description:** This epic covers the foundational functionality that allows a user to securely connect their Web3 wallets to the bridge website. It is the mandatory first step for any user, enabling them to view their in-game asset balances and identify themselves to the application before they can perform any transactions.
**2. Business Goal:** This epic is foundational and supports all primary business goals ("Unlock New Markets," "Enhance Economic Activity," etc.) by providing the necessary entry point for any user to engage with the bridge. A seamless and reliable connection experience is critical for building user trust from the very first interaction.
**3. High-Level Acceptance Criteria:**
- A user can successfully connect at least one supported Ethereum wallet.
- A user can successfully connect at least one supported Solana wallet.
- Once connected, the UI correctly displays the user's public wallet addresses.
- Once connected, the UI correctly fetches and displays the user's balances for all four in-game resources.
- A user can securely disconnect their wallet(s) from the application.
**4. Scope:**
- **In Scope:**
- Integration with specified Ethereum wallets (MetaMask, Rabby, Rainbow).
- Integration with specified Solana wallets (Phantom, Solflare, Backpack).
- Displaying addresses and balances for Wood, Coal, Water, and Gas.
- The "Disconnect" functionality.
- **Out of Scope:**
- Wallet creation or funding tutorials.
- Displaying balances for non-resource tokens (e.g., native ETH or SOL).
- Displaying transaction history (covered in a separate epic).
**5. Dependencies:**
- None. This epic is a foundational dependency for all other bridge functionality epics.
**6. Success Metrics:**
- **Wallet Connection Success Rate:** > 99% of connection attempts are successful.
## **STORY-001: User Connects an Ethereum Wallet**
**1. Epic:** `Epic-001: Wallet & Account Management`
**2. Priority:** High 🟥
**3. User Story: As a** user, **I want to** connect my Ethereum-compatible wallet, **so that** I can interact with the bridge website and select my source assets.
**4. Acceptance Criteria:**
- **Scenario 1: Successful Connection**
- **Given** I am a user on the bridge website with an Ethereum wallet extension installed (e.g., MetaMask).
- **When** I click the "Connect Wallet" button for the Ethereum section.
- **Then** my wallet extension prompts me to approve the connection.
- **And** I approve the connection.
- **Then** the website UI updates to show my truncated wallet address and begins fetching my resource token balances.
- **Scenario 2: User Rejects Connection**
- **Given** I am prompted by my wallet to approve a connection.
- **When** I reject the connection request in the wallet pop-up.
- **Then** the website's UI remains in a disconnected state and does not show an error.
- **Scenario 3: No Wallet Installed**
- **Given** I am a user on the bridge website without a compatible wallet extension installed.
- **When** I click the "Connect Wallet" button.
- **Then** the website displays a helpful message guiding me to install a supported wallet, along with a link to its official website.
**5. Dependencies:**
- **UI/UX Design:** This story is dependent on the final design mockups for the wallet connection modal and the "connected" state of the header/UI.
- **Story Dependencies:** None. This story is a prerequisite for most other stories.
**6. Notes / Attachments:**
- This story covers the initial connection for the source chain (Ethereum).
- **Supported Wallets:** MetaMask, Rabby, Rainbow.
## STORY-002: User Connects a Solana Wallet
**1. Epic:** `Epic-001: Wallet & Account Management`
**2. Priority:** High 🟥
**3. User Story:As a** user, **I want to** connect my Solana-compatible wallet, **so that** I can specify a destination for my assets in 'Standard' mode.
**4. Acceptance Criteria:**
- **Scenario 1: Successful Connection**
- **Given** I am a user on the bridge website with a Solana wallet extension installed (e.g., Phantom).
- **When** I click the "Connect Wallet" button for the Solana section.
- **Then** my wallet extension prompts me to approve the connection.
- **And** I approve the connection.
- **Then** the website UI updates to show my truncated Solana wallet address (e.g., `4E2d...y7xW`).
- **Scenario 2: User Rejects Connection**
- **Given** I am prompted by my wallet to approve a connection.
- **When** I reject the connection request in the wallet pop-up.
- **Then** the website's UI remains in a disconnected state for the Solana section and does not show an error.
- **Scenario 3: No Wallet Installed**
- **Given** I am a user on the bridge website without a compatible Solana wallet extension installed.
- **When** I click the "Connect Wallet" button for the Solana section.
- **Then** the website displays a helpful message guiding me to install a supported wallet, along with a link to its official website.
**5. Dependencies:**
- **UI/UX Design:** This story is dependent on the final design mockups for the wallet connection modal and the "connected" state of the UI.
- **Story Dependencies:** None.
**6. Notes / Attachments:**
- This story is critical for the 'Standard' transfer mode.
- **Supported Wallets:** Phantom, Solflare, Backpack.
## **STORY-003: User Views Connected Wallet Addresses**
**1. Epic:** `Epic-001: Wallet & Account Management`
**2. Priority:** High 🟥
**3. User Story:As a** user, **I want to** see my connected wallet addresses clearly displayed on the interface, **so that** I can be confident I am using the correct accounts.
**4. Acceptance Criteria:**
- **Scenario 1: ETH Wallet Connected**
- **Given** I have successfully connected my Ethereum wallet.
- **When** I view the bridge interface.
- **Then** my truncated Ethereum address (e.g., `0x123...4567`) is displayed in the source/destination section.
- **Scenario 2: SOL Wallet Connected**
- **Given** I have successfully connected my Solana wallet.
- **When** I view the bridge interface.
- **Then** my truncated Solana address (e.g., `4E2d...y7xW`) is displayed in the source/destination section.
- **Scenario 3: Both Wallets Connected in 'Standard' Mode**
- **Given** I have connected both my Ethereum and Solana wallets.
- **When** I view the bridge interface.
- **Then** both wallet addresses are correctly displayed in their respective 'From' and 'To' sections.
**5. Dependencies:**
- **UI/UX Design:** Dependent on the final design mockups for the "connected" state of the header and bridge modal.
- **Story Dependencies:** `STORY-001` (User Connects an Ethereum Wallet), `STORY-002` (User Connects a Solana Wallet).
**6. Notes / Attachments:**
- The design should include a simple way for users to copy their full address to the clipboard (e.g., a copy icon).
- The truncated address format should be consistent (e.g., first 4 and last 4 characters).
## STORY-004: User Views Resource Token Balances
**1. Epic:** `Epic-001: Wallet & Account Management`
**2. Priority:** High 🟥
**3. User Story:As a** user, **I want to** view my balances for all supported game resources on the selected network, **so that** I know what assets I have available to bridge.
**4. Acceptance Criteria:**
- **Scenario 1: ETH Balances Fetched**
- **Given** I have successfully connected my Ethereum wallet.
- **When** the connection is established.
- **Then** the UI fetches and correctly displays my balances for **Wood, Coal, Water, and Gas** from the Ethereum network.
- **Scenario 2: Solana Balances Fetched**
- **Given** I have successfully connected my Solana wallet and set it as the source network.
- **When** the connection is established.
- **Then** the UI fetches and correctly displays my balances for **Wood, Coal, Water, and Gas** from the Solana network.
- **Scenario 3: Zero Balance Display**
- **Given** my connected wallet holds a zero balance for a specific resource.
- **When** the balances are displayed.
- **Then** the UI clearly shows "0" for that resource, not an error or a blank space.
- **Scenario 4: Graceful Loading State**
- **Given** I have just connected my wallet.
- **When** the UI is fetching the balances from the blockchain.
- **Then** a loading indicator (e.g., a skeleton loader) is displayed in place of the balance amounts until the data is retrieved.
**5. Dependencies:**
- **Technical:** This story is dependent on having reliable RPC endpoints for both Ethereum and Solana to query smart contracts.
- **Story Dependencies:** `STORY-001` (User Connects an Ethereum Wallet), `STORY-002` (User Connects a Solana Wallet).
**6. Notes / Attachments:**
- The UI should handle and format the token decimals correctly to display a human-readable number.
- Consider adding a "Refresh" button to allow users to manually update their balances.
## STORY-005: Default Asset Pre-Selection
**1. Epic:** `Epic-001: Wallet & Account Management`
**2. Priority:** Medium 🟨
**3. User Story:As a** user, **I want to** see 'Wood' pre-selected as the default asset to bridge, **so that** the interface is immediately ready to use and I have one less field to configure for a common transfer.
**4. Acceptance Criteria:**
- **Scenario 1: Initial Load After Connecting**
- **Given** I am a user and I have just connected my wallet.
- **When** the bridge transfer UI loads.
- **Then** the asset selection field is automatically populated with 'Wood'.
- **And** the UI displays my current balance for 'Wood' (as per STORY-004).
- **Scenario 2: User Can Still Change Asset**
- **Given** 'Wood' has been selected by default.
- **When** I click on the asset selection dropdown.
- **Then** I can see and select any of the other supported assets (Coal, Water, Gas).
**5. Dependencies:**
- **UI/UX Design:** Dependent on the final design of the asset selection component.
- **Story Dependencies:** `STORY-004` (User Views Resource Token Balances).
**6. Notes / Attachments:**
- This feature is intended to streamline the user experience, especially for first-time users.
- The default asset can be changed later based on analytics of which token is most frequently bridged.
## STORY-006: User Disconnects Wallet(s)
**1. Epic:** `Epic-001: Wallet & Account Management`
**2. Priority:** High 🟥
**3. User Story:As a** user, **I want to** disconnect my wallet(s) from the website with a single click, **so that** I can securely end my session and revoke the site's permissions.
**4. Acceptance Criteria:**
- **Scenario 1: User Disconnects**
- **Given** I have at least one wallet connected to the bridge website.
- **When** I click the "Disconnect" button.
- **Then** the UI reverts to its initial, disconnected state.
- **And** my wallet address and token balances are cleared from the display.
- **And** the "Connect Wallet" button becomes visible again.
- **Scenario 2: Disconnecting with Both Wallets Connected**
- **Given** I have both my Ethereum and Solana wallets connected.
- **When** I click the main "Disconnect" button.
- **Then** both wallet connections are terminated simultaneously.
**5. Dependencies:**
- **UI/UX Design:** Dependent on the final design of the "Disconnect" button, which is typically located near the connected wallet address display.
- **Story Dependencies:** `STORY-001` (User Connects an Ethereum Wallet), `STORY-002` (User Connects a Solana Wallet).
**6. Notes / Attachments:**
- This is a standard security feature that gives users control over their connection state.
- The disconnect action should only affect the website's connection to the wallet; it should not require a pop-up confirmation from the wallet itself.
# **Epic-002: 'Standard' Mode Bridge Transfer**
**1. Description:**
This epic covers the end-to-end user journey for the primary, dual-wallet bridging method. It is designed for users who prioritize security against typos and are comfortable paying gas fees on both the source and destination networks. This flow requires the user to perform a final "claim" transaction on the destination chain to receive their assets, primarily serving our “Veteran Victor" persona.
**2. Business Goal:**
This epic directly supports the business goals of **"Enhance Economic Activity"** and **"Establish a Lasting Competitive Advantage"**. By providing a robust and secure transfer method for our core players, we build trust and enable the seamless movement of assets, which is critical for the health of the multi-chain game economy.
**3. High-Level Acceptance Criteria:**
- A user can successfully complete a bidirectional transfer (ETH ↔ SOL) of any of the four resource tokens using this mode.
- The flow successfully enforces that both a source and destination wallet must be connected.
- The user is clearly guided through the two-part process: initiating the transfer on the source chain and claiming the assets on the destination chain.
- The user's token balance is correctly debited from the source wallet and credited to the destination wallet upon completion.
- The process can handle common user errors, such as rejecting a transaction in the wallet, with clear feedback.
**4. Scope:**
- **In Scope:**
- UI for selecting 'Standard' mode.
- All transfer configuration fields (token, amount, direction swap).
- Source chain wallet prompts (Approve & Burn).
- UI prompts guiding the user to the "Claim" step.
- Destination chain wallet prompt (Claim).
- **Out of Scope:**
- The 'Gasless Destination' mode flow (`Epic-003`).
- Automatic recovery for users who fail to claim their tokens (may be a future feature).
- Bridging NFTs or other non-resource tokens.
**5. Dependencies:**
- `Epic-001: Wallet & Account Management` - A user must be able to successfully connect both source and destination wallets before they can initiate this flow.
**6. Success Metrics:**
- **Transaction Success Rate:** > 90% of initiated 'Standard' mode transfers are completed successfully.
- **Flow Adoption Rate:** The percentage of total bridge volume and transactions that utilize this mode.
- **Average End-to-End Completion Time:** The average time from the initial source confirmation to the final destination confirmation is under 2 minutes.
## **STORY-007: User Configures Transfer Direction and Mode**
**1. Epic:** `Epic-002: 'Standard' Mode Bridge Transfer`
**2. Priority:** High 🟥
**3. User Story:As a** user, **I want to** select the 'Standard' transfer mode and easily set the direction of my transfer, **so that** I can begin configuring my specific transaction.
**4. Acceptance Criteria:**
- **Scenario 1: Default State**
- **Given** I have my wallet(s) connected.
- **When** the bridge UI loads.
- **Then** the 'Standard' mode is selected by default.
- **And** the bridge direction is defaulted to Ethereum (From) → Solana (To).
- **Scenario 2: User Swaps Direction**
- **Given** the bridge direction is set from Ethereum to Solana.
- **When** I click the "swap direction" icon (the two arrows).
- **Then** the 'From' section becomes Solana and the 'To' section becomes Ethereum.
- **And** my displayed balances update to reflect my Solana wallet's assets.
- **Scenario 3: User Switches to Gasless Mode**
- **Given** I am in 'Standard' mode.
- **When** I click the toggle to select 'Gasless Destination' mode.
- **Then** the UI for the 'To' section updates to show a paste-able input field instead of a connected wallet display.
**5. Dependencies:**
- **UI/UX Design:** Dependent on the final design mockups for the main bridge component, including the mode toggle and direction swap icon.
- **Story Dependencies:** None for the UI controls. The functionality for displaying balances after a swap is dependent on the completion of stories in `Epic-001`.
**6. Notes / Attachments:**
- This story covers the primary controls for setting up a transfer.
- The "swap direction" functionality is a key part of the UI and combines two requirements from our BRD (FR-6 and FR-12).
## STORY-008: User Selects Asset and Enters Amount
**1. Epic:** `Epic-002: 'Standard' Mode Bridge Transfer`
**2. Priority:** High 🟥
**3. User Story:As a** user, **I want to** select a resource token and enter the amount I wish to transfer, **so that** I can define the primary parameters of my bridge transaction.
**4. Acceptance Criteria:**
- **Scenario 1: User Selects a Token**
- **Given** I have my source wallet connected and the asset defaults to 'Wood'.
- **When** I click the asset selection dropdown.
- **Then** I am shown a list of all four supported resources (Wood, Coal, Water, Gas) along with my balance for each.
- **And** upon selecting a new asset (e.g., 'Coal'), the UI updates to show 'Coal' as the active selection.
- **Scenario 2: User Enters a Valid Amount**
- **Given** I have selected an asset for which I have a balance greater than zero.
- **When** I enter an amount that is less than or equal to my balance.
- **Then** the input is accepted, and the 'Confirm Transaction' button becomes enabled (assuming all other fields are valid).