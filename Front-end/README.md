# Social Media Platform

A modern social media platform built with React, TypeScript, and Tailwind CSS. This project provides a clean and responsive user interface for social networking.

## Features

- **Modern UI Design**: Clean and responsive interface built with Tailwind CSS
- **Dark Mode Support**: Seamless dark/light mode switching
- **Core Social Features**:
  - Profile viewing
  - News feed
  - Friend list
  - Sponsored content section
  - Post creation ("On Your Mind" feature)
  - Header with navigation

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- ESLint for code quality

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone [your-repository-url]
cd socail-media
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/         # React components
│   ├── Header.tsx     # Navigation header
│   ├── Profile.tsx    # User profile component
│   ├── NewFeed.tsx    # News feed component
│   ├── OnYourMind.tsx # Post creation component
│   ├── Sponsor.tsx    # Sponsored content
│   └── FriendList.tsx # Friends list component
├── assets/            # Static assets (images)
├── App.tsx            # Main application component
└── main.tsx          # Application entry point
```

## Contributing

Feel free to submit issues and pull requests to improve the project.

## License

[Your chosen license]
