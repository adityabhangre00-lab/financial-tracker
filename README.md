# FinTrack - Personal Finance Tracker

FinTrack is a comprehensive personal finance tracker web application built as a college project. It allows users to manage their income and expenses, set budgets, and visualize their financial data through charts and reports.

## Features

-   **Local Authentication**: Simple and secure signup and login system. User data is stored locally.
-   **Dashboard**: An at-a-glance overview of your total balance, monthly income, expenses, and savings.
-   **Transaction Management**: Easily add, edit, and delete income and expense entries with categories and dates.
-   **Category System**: Organize transactions with predefined categories (e.g., Salary, Food, Rent) and the option to use custom ones.
-   **Data Visualization**: Interactive charts including a monthly expense pie chart and an income vs. expense bar chart to analyze your financial habits.
-   **Transaction History**: A detailed and filterable table view of all your past transactions.
-   **Budgeting**: Set monthly budgets and get alerts when you're close to exceeding them.
-   **Dark/Light Mode**: Switch between themes for comfortable viewing in any lighting.
-   **Responsive Design**: A clean and modern interface that works seamlessly on desktops, tablets, and mobile devices.
-   **Offline First**: The application is designed to run entirely on your local machine without needing an internet connection.

## Tech Stack

-   **Framework**: Next.js (App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **UI Components**: shadcn/ui
-   **Charts**: Recharts
-   **Backend Logic**: Next.js Server Actions
-   **Database**: Local JSON files (simulating a database for local-only use)
-   **Icons**: Lucide React

## Getting Started

### Prerequisites

-   Node.js (v18 or later recommended)
-   npm, yarn, or pnpm

### How to Run Locally

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open the application:**
    Open your web browser and navigate to [http://localhost:9002](http://localhost:9002).

You can start by signing up for a new account or using a pre-configured dummy account to explore the features.
