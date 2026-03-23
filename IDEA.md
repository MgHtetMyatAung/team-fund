# TeamMint Full-Stack Foundation

**Context:** Build a Next.js (App Router) application called "TeamMint." This is a digital fund control system for teams using a "Team Coin" (virtual currency).

**Stack:**
- **Framework:** Next.js latest
- **Database/Auth:** PostgreSQL + BetterAuth
- **ORM:** Prisma
- **Styling:** Tailwind CSS + shadcn/ui
- **Icons:** Lucide-React
- **Animation:** Framer Motion + canvas-confetti

### 1. Database Schema Logic
Create a Prisma schema that includes:
- **User:** Roles `ADMIN` or `MEMBER`.
- **Wallet:** One per user, stores `balance`.
- **TeamWallet:** A single global record for the team's shared treasury.
- **TeamEvent:** `targetAmount`, `currentPool`, `status` (OPEN/CLOSED).
- **EventExpense:** Linked to an event to track actual costs.
- **SpinWheel & ParticipantSpin:** To track the "One-Spin" rule per game per user.

### 2. The Golden Rules (Hard-Code these in Server Actions)
- **Minting:** Admins can mint coins to Members. **Logic Check:** If `adminId === targetMemberId`, throw an error. Admins cannot print money for themselves.
- **Transfers:** Members can send coins to other members or the `TeamWallet`. Balance must be $\ge$ amount.
- **Crowdfunding:** Only Members can contribute to Events. 
- **Event Settlement:** When an Admin closes an event, the logic must be: `EventPool - ActualExpense = Surplus`. The Surplus is automatically added to the `TeamWallet`.
- **Utility Bills:** Admins can create expenses (e.g., "WiFi Bill") that deduct directly from the `TeamWallet`.
- **The Pocket:** A "Spin Wheel" game where the server determines the win first, then the UI animates. Ensure `ParticipantSpin` prevents a user from spinning more than once.

### 3. Feature Set for Sprint 1
- **Layout:** A sleek, modern dashboard with a sidebar.
- **Global Stats:** Show the User's balance and the Team Wallet's total balance.
- **Real-time:** Use Supabase Real-time to update the `currentPool` of an event when a member contributes.
- **Components:** - A "Transfer" modal.
    - An "Event Card" with a progress bar that turns gold when overfunded.
    - An Admin-only "Minting" form.

**Instructions:** Please start by generating the `schema.prisma` and the core `actions/wallet.ts` for minting and transfers. Then build the main Dashboard page.

***