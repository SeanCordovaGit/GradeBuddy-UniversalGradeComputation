# 🐯 GradeBuddy

> An advanced academic grade tracker and predictive simulator built for university students.

GradeBuddy is a full-stack Next.js application designed to handle the complex, nested grading syllabi of modern university courses. Moving beyond simple average calculators, GradeBuddy features a custom grading engine capable of parsing multi-state subjects (like 60/40 Lecture/Laboratory splits), custom transmutation curves, and mutually exclusive academic periods.

## ✨ Key Features

* **Predictive "What-If" Simulator:** Features an algorithmic target tracker that mathematically forecasts the exact raw scores a student needs on remaining assessments to secure their target General Weighted Average (GWA).
* **Dual-State Grading Engine:** Seamlessly handles merged courses (e.g., Lecture 60% + Lab 40%) by providing isolated, independent gradebooks that automatically aggregate into a single transmuted final grade.
* **Dynamic Syllabi Architecture:** Fully customizable grading structures supporting:
    * **Periodic:** Standard 2-way splits (Prelims & Finals).
    * **Trimestral:** 3-way splits (Prelims, Midterms, Finals).
    * **Shiftings:** Specialized Pre-Med structures (1st Shift, 2nd Shift, Finals).
    * **Cumulative:** Engineering-style 100% pooled grading.
* **Custom Transmutation Curves:** Users can define specific passing raw base grades (e.g., Base 50, Base 60, Base 65) to ensure accurate, university-specific 1.00 - 5.00 transmutations.
* **Live Semestral Aggregator:** Automatically calculates live term GWAs based on individual subject unit weights.
* **Secure Authentication:** Multi-tenant user data isolation powered by NextAuth and Google OAuth.

## 🛠 Tech Stack

* **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide React
* **Backend:** Next.js API Routes / Server Actions
* **Database:** Prisma ORM, PostgreSQL (or your chosen DB)
* **Authentication:** NextAuth.js (Google Provider)

## 🚀 Getting Started

Follow these steps to run GradeBuddy locally on your machine.

### Prerequisites
* Node.js (v18 or higher)
* A relational database (PostgreSQL, MySQL, etc.)
* A Google Cloud Console account (for OAuth credentials)

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/yourusername/gradebuddy.git](https://github.com/yourusername/gradebuddy.git)
   cd gradebuddy
2. **Install Dependencies**
   ```bash
   npm install

3. **Set up Environment Variables:**
Create a .env file in the root directory and add the following:

```bash
DATABASE_URL="your_database_connection_string"
NEXTAUTH_SECRET="a_random_secure_string"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth Credentials
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
```
4.  **Initialize the Database:**
Push the Prisma schema to your database and generate the client.
```
npx prisma db push
npx prisma generate
```
Run the Development Server:
```
npm run dev
```

Open http://localhost:3000 in your browser to see the app.

🗄️ Database Structure (Prisma)
The application uses a highly relational database architecture to isolate user data and support nested syllabus structures:

User: Managed by NextAuth.

Semester: Belongs to a User. Tracks academic term settings (e.g., hasShiftings, hasMidterms).

Subject: Belongs to a Semester. Stores raw unit counts, period grades, and a JSON payload containing the user's custom syllabus tree (Periods -> Components -> Items).

🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

   
