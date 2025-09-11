# Secret Santa Web App

A web application to organize **Secret Santa** events for teams or groups. Users can upload employee lists, shuffle assignments, and generate Secret Santa pairings. Built with **React**, **TypeScript**, **Tailwind CSS**, and **MobX** for state management.

---

## Features

- **User Login**

  - Dummy login with any email and password (minimum 6 characters)

- **Employee Management**

  - Import employee data from CSV files.
  - You can add, edit or delete the employee if needed manually (ie. if employees in csv missing some employees)

- **Secret Santa Shuffle**

  - Assign secret gift receivers to each employee randomly.
  - Prevents shuffling for:

    - Less than 2 employees
    - Odd number of employees

- **Result Generation**

  - Display Secret Santa results after shuffling.

- **Responsive Design**

  - Fully responsive and styled with Tailwind CSS.

- **Theme Toggle**

  - Light/Dark mode support.

---

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **State Management:** MobX
- **Routing:** React Router
- **Testing:** Jest, React Testing Library
- **Build Tool:** Vite

---

## Project Structure

```
src/
├─ assets/            # Images, icons, etc.
├─ pages/
│  └─ StartGame.tsx   # Main Secret Santa page
├─ stores/
│  ├─ employeeStore.ts # MobX store for employees
│  └─ tokenStore.ts    # MobX store for authentication
├─ utils/
│  └─ helperFunctions.ts # Validation and utility functions
├─ __tests__/
│  └─ startGame.test.tsx # Component tests
└─ App.tsx
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- npm or yarn

### Installation

```bash
git clone <repository-url>
cd frontend
npm install
```

### Run the Project

```bash
npm run dev
```

- Open `http://localhost:5173` in your browser.

### Run Tests

```bash
npm test
```

- Includes **Jest** unit and integration tests for components, including file upload and Secret Santa shuffle logic.

---

## Usage

1. **Login**

   - Use any email and a password with minimum 6 characters.

2. **Import Employees**

   - Click **Upload CSV** to import last year’s Secret Santa assignments.
   - CSV format:

     ```csv
     Name,Email
     Alice,alice@example.com
     Bob,bob@example.com
     ```

3. **Select Year**

   - Optionally check "First year" for new participants.

4. **Shuffle Employees**

   - Click the **Shuffle** button to assign Secret Santa pairs.
   - Displays error messages if:

     - Less than 2 employees
     - Odd number of employees

5. **View Results**

   - Secret Santa results are displayed after a successful shuffle.

---

## CSV Requirements

- Must contain at least **two employees**.
- Column names: `Name`, `Email`.
- Invalid CSV files will show an error.

---

## Testing

Tests are written using **Jest** and **React Testing Library**:

- Validate CSV upload handling (valid/invalid files)
- Shuffle logic (even/odd number of employees)
- Error messages display
- Secret Santa result generation

---

## Future Enhancements

- Email notifications for Secret Santa assignments.
- Export results to CSV or PDF.
- Integration with authentication and user management.

---

## Author

Sugapriya Shanmugaraja
Email: sugapriyashanmugaraj@gmail.com

---

## License

MIT License
