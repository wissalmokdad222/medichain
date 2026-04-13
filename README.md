# MediChain AI - FullStack DApp

MediChain AI is a decentralized platform for medical record management, combining Blockchain (Solidity), AI, and a modern Web interface.

## Project Structure

- **frontend/**: Next.js application with Tailwind CSS and Ethers.js.
- **backend/**: FastAPI Python application for user management and simulated Web3 wallet generation.
- **contracts/**: Hardhat environment with Solidity smart contracts.

## Running the Project Locally

### 1. Blockchain (Hardhat)
```bash
cd contracts
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

### 2. Backend (FastAPI)
```bash
cd backend
# Activate venv
.\venv\Scripts\activate
uvicorn main:app --reload
```

### 3. Frontend (Next.js)
```bash
cd frontend
npm run dev
```

## Smart Contracts (Local)
- **MediChain**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **MediChainAccess**: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`

## Main Features
- **Decentralized Storage**: Integration with IPFS (Simulated) and Blockchain.
- **AI Diagnostics**: Assistive AI for medical imaging and analysis.
- **Role-Based Access**: Specialized views for Patients, Doctors, and Hospitals.
- **Self-Sovereign Identity**: Patients own their data via Web3 wallets.
