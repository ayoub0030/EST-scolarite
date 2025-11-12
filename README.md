# SchoolSyncPro

![SchoolSyncPro Banner](https://via.placeholder.com/1200x400?text=SchoolSyncPro+Banner)

> **Important Notice**: This is a private repository containing a freelance project developed for a university client in Agadir, Morocco. Access to this repository is strictly limited to authorized personnel and AI-assisted development tools.

A comprehensive school management system developed for [University Name] in Agadir, designed for student administration, document generation, and academic tracking. This system was built as a freelance project to modernize the university's student record management and document generation processes.

## 🚀 Recent Updates

### Excel Import System (November 2025)
- 🆕 **Excel/CSV Import** with intelligent column mapping
- 🔄 Automatic student creation/updates from spreadsheets
- ✅ Data validation and error reporting
- 📊 Supports bulk operations for efficient data management

### Document Generation (November 2025)
- ✨ **Batch Processing** for multiple attestations
- 🎯 Personalized ZIP filenames with timestamps
- 🔍 Enhanced search and filter capabilities
- 📑 Support for both PDF and Word (DOCX) formats
- 🎨 Customizable document templates

### User Experience (November 2025)
- 🔍 Real-time search across student records
- ✅ Improved form validation
- 📱 Mobile-responsive design improvements
- ⚡ Performance optimizations

## 🔒 Access Information

- This is a **private repository**
- Access is restricted to the development team and authorized university staff
- AI assistance is used for development and maintenance
- All data and code are proprietary and confidential

## Features

### Student Management
- 📊 Student records with detailed profiles
- 📥 Bulk import from Excel/CSV
- 🔍 Advanced search and filtering
- 📱 Responsive interface for all devices

### Document Generation
- 📝 Generate attestations (Inscription/Scolarité)
- 📑 Multiple formats: PDF, Word (DOCX)
- 🖨️ Batch processing
- 🎨 Customizable templates

### Academic Tracking
- 📅 Academic year management
- 📊 Performance metrics
- 📈 Progress tracking
- 📋 Report generation

## Tech Stack

### Frontend
- ⚛️ React 18 with TypeScript
- 🎨 Tailwind CSS for styling
- 🔄 React Query for data fetching
- 🛣️ React Router for navigation
- 📱 Fully responsive design

### Backend
- 🚀 Node.js with Express
- 🗄️ SQLite with Prisma ORM
- 📄 RESTful API
- 🔐 JWT Authentication
- 📄 Excel/CSV processing

## Getting Started

### Prerequisites
- Node.js 16+ (LTS recommended)
- npm 8+ or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/SchoolSyncPro.git
   cd SchoolSyncPro
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   
   # Install server dependencies
   cd ../server
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env` in both `client` and `server` directories
   - Update the values as needed

4. **Initialize the database**
   ```bash
   cd server
   npx prisma migrate dev
   ```

5. **Start the development servers**
   ```bash
   # In the server directory
   npm run dev
   
   # In a new terminal, from the client directory
   cd ../client
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - API: http://localhost:3000

## Project Structure

```
SchoolSyncPro/
├── client/                 # Frontend React application
│   ├── public/            # Static files
│   └── src/               # Source code
│       ├── components/    # Reusable components
│       ├── pages/         # Page components
│       └── ...
├── server/                # Backend server
│   ├── prisma/           # Database schema
│   ├── src/              # Source code
│   └── ...
├── .gitignore
└── package.json
```

## Documentation

- [Frontend Documentation](./FRONTEND.md)
- [Backend Documentation](./server/BACKEND.md)
- [Database Documentation](./server/DATABASE.md)

## Available Scripts

### Client
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run lint` - Lint code

### Server
- `npm run dev` - Start development server with hot-reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run test` - Run tests
- `npx prisma studio` - Database GUI (runs on http://localhost:5555)

## Environment Variables

### Client (`.env`)
```
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=SchoolSyncPro
```

### Server (`.env`)
```
DATABASE_URL="file:./dev.db"
JWT_SECRET=your_jwt_secret
PORT=3000
NODE_ENV=development
```

## Deployment

### Prerequisites
- Node.js 16+ and npm
- PM2 (for process management)
- Nginx (as reverse proxy, optional)

### Steps
1. Build the application:
   ```bash
   # Build client
   cd client
   npm run build
   
   # Build server
   cd ../server
   npm run build
   ```

2. Set up environment variables in production

3. Start the server with PM2:
   ```bash
   pm2 start dist/index.js --name schoolsyncpro
   ```

4. (Optional) Set up Nginx as reverse proxy

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Contact

Project Link: [https://github.com/yourusername/SchoolSyncPro](https://github.com/yourusername/SchoolSyncPro)

## Acknowledgments

- [Prisma](https://www.prisma.io/)
- [React](https://reactjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)
