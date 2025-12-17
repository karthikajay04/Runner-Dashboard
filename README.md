# Runner Dashboard Challenge

## 1. Project Overview
This project is a high-performance **CSV Runner Dashboard** built as a response to the frontend coding challenge. It allows users to upload raw running data (CSV), validates it strictly, and visualizes performance metrics through an interactive, modern dashboard.

**Built With:** Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, and Recharts.

## 2. Assumptions & Decisions
- **Client-Side Processing**: Data is parsed and processed entirely in the browser using `papaparse` and React state. No data is sent to a backend, ensuring privacy and speed for this demo.
- **Strict Validation**: The app enforces a strict schema. Rows with missing columns or invalid number formats (e.g., text in 'miles') are rejected to ensure data integrity.
- **Cumulative Calculation**: The "Progress" chart calculates cumulative sums over time to show growth, rather than just daily values.
- **Header Normalization**: CSV headers are automatically trimmed and lowercased to handle minor formatting inconsistencies (e.g., "Date " vs "date").

## 3. Prerequisites
- **Node.js**: Version 18.17.0 or higher.
- **npm** or **yarn** package manager.
- No local database is required (in-memory state).

## 4. Setup

### Installation
Clone the repository and install dependencies:
```bash
npm install
```

### Environment Variables
This project is purely client-side and does not currently require any secret environment variables.
*You may skip the `.env` setup step.*

## 5. Run & Verify

### Start Development Server
```bash
npm run dev
```
Access the app at: [http://localhost:3000](http://localhost:3000)

### Verification Steps
1.  **Initial Load**: Verify the landing page shows the "Upload Runner Data" dropzone.
2.  **Upload & Validate**:
    *   Create a file `test.csv` with the sample data below.
    *   Drag and drop it into the upload area.
    *   **Success**: You should be redirected to the Dashboard view.
3.  **Check Metrics**:
    *   Select "All Runners" (default). Verify metrics show aggregate totals.
    *   Use the dropdown to select "Alice". Verify metrics and charts update to show only Alice's data.
4.  **Error Handling**:
    *   Modify `test.csv` to replace a number with text (e.g., "five").
    *   Upload again. Verify a red error alert appears specifying the row number.

### Sample CSV Data
```csv
date,person,miles run
2023-01-01,Alice,5.5
2023-01-02,Bob,3.2
2023-01-03,Alice,4.0
2023-01-03,Charlie,6.1
2023-01-05,Bob,5.0
2023-01-06,Alice,10.0
2023-01-07,Charlie,3.5
2023-01-08,Alice,2.1
```

## 6. Features & Limitations

### Features
- **Dynamic Filtering**: Instant switching between global and per-runner views.
- **Interactive Charts**:
    - **Cumulative Progress**: Multi-colored line chart showing growth over time.
    - **Leaderboard**: Bar chart ranking runners by total distance.
- **Animated UI**: Smooth transitions and number counting effects using Framer Motion.
- **Resilient Parsing**: Handles BOM markers and whitespace in headers.

### Limitations
- **Persistence**: Data is lost on page refresh (React State only).
- **Mobile Interaction**: Complex charts are optimized for desktop/tablet but remain viewable on mobile.

## 7. Architecture

### Folder Structure
- `/app`: Next.js App Router pages and global layouts.
- `/components/dashboard`: Feature-specific components (`file-uploader`, `metrics-cards`, `charts-container`).
- `/components/ui`: Reusable shadcn/ui primitives.
- `/hooks/use-runner-data.ts`: **Core Logic**. Handles all data filtering, transformation, and metric calculations.
- `/lib/validators.ts`: Zod schemas for strict type safety.

### State Management
- Uses a **Custom Hook (`useRunnerData`)** pattern.
- The raw data is lifted to the page level, while the hook derives filtered views and stats using `useMemo` for performance.

## 8. Accessibility & UI
- **Contrast**: High-contrast Neon theme ensures text is readable against the background.
- **Screen Readers**: Interactive elements (buttons, inputs) use semantic HTML and correct ARIA labels via Radix UI primitives.
- **Focus States**: Visible focus rings are maintained for keyboard navigation.
- **Typography**: Uses `Geist Sans` for clean, legible interfaces across all sizes.
