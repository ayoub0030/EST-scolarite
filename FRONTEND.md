# SchoolSyncPro Frontend Documentation

## Table of Contents
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Component Architecture](#component-architecture)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Routing](#routing)
- [Styling](#styling)
- [Environment Variables](#environment-variables)
- [Development Setup](#development-setup)
- [Build & Deployment](#build--deployment)

## Project Structure

```
src/
├── assets/          # Static assets (images, fonts, etc.)
├── components/      # Reusable UI components
│   ├── common/      # Common components (buttons, inputs, etc.)
│   ├── layout/      # Layout components (header, sidebar, etc.)
│   └── students/    # Student-related components
├── hooks/           # Custom React hooks
├── pages/           # Page components (routes)
│   ├── Students/
│   ├── Attestations/
│   └── ...
├── services/        # API service layer
├── store/           # State management (Redux, Context, etc.)
├── styles/          # Global styles and themes
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── App.tsx          # Main application component
└── main.tsx         # Application entry point
```

## Tech Stack

- **Framework**: React 18
- **Language**: TypeScript
- **State Management**: React Query + Context API
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Form Handling**: React Hook Form
- **UI Components**: Headless UI + Custom Components
- **Data Fetching**: Axios
- **Build Tool**: Vite
- **Testing**: Jest + React Testing Library

## Component Architecture

### Student Management
- `StudentList` - Displays paginated list of students
- `StudentForm` - Form for adding/editing students
- `StudentFilters` - Filter and search functionality
- `ImportDialog` - Excel import functionality

### Document Generation
- `AttestationGenerator` - Main attestation generation component
- `TemplateSelector` - Template selection UI
- `PreviewModal` - Document preview
- `BatchActions` - Batch operations UI

### Common Components
- `DataTable` - Reusable data table with sorting/pagination
- `Button` - Custom button component
- `Input` - Form input with validation
- `Modal` - Reusable modal dialog
- `Toast` - Notification system

## State Management

### Local State
- Component-level state with `useState`
- Form state with `useForm` (React Hook Form)
- Local storage for user preferences

### Global State
- **React Query** for server state
  - Caching
  - Background updates
  - Optimistic updates
  - Automatic refetching
- **Context API** for UI state
  - Theme
  - Authentication
  - Global loading states

## API Integration

### Service Layer
```typescript
// services/studentService.ts
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export const studentService = {
  getAll: (params = {}) => 
    axios.get(`${API_URL}/students`, { params }),
    
  getById: (id) => 
    axios.get(`${API_URL}/students/${id}`),
    
  create: (data) => 
    axios.post(`${API_URL}/students`, data),
    
  update: (id, data) => 
    axios.put(`${API_URL}/students/${id}`, data),
    
  delete: (id) => 
    axios.delete(`${API_URL}/students/${id}`),
    
  importExcel: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(`${API_URL}/students/import`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }
};
```

### React Query Hooks
```typescript
// hooks/useStudents.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentService } from '../services/studentService';

export const useStudents = (params = {}) => {
  return useQuery(['students', params], 
    () => studentService.getAll(params).then(res => res.data)
  );
};

export const useCreateStudent = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (data) => studentService.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['students']);
      },
    }
  );
};
```

## Routing

### Route Configuration
```typescript
// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="students/:id" element={<StudentDetail />} />
          <Route path="attestations" element={<AttestationsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

### Protected Routes
```typescript
// components/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};
```

## Styling

### Tailwind CSS
- Utility-first CSS framework
- Custom theme configuration in `tailwind.config.js`
- Responsive design with breakpoints
- Dark mode support

### Component Styling
```tsx
// Example component with Tailwind
const Button = ({ children, variant = 'primary', ...props }) => {
  const baseStyles = 'px-4 py-2 rounded-md font-medium transition-colors';
  
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  
  return (
    <button
      className={`${baseStyles} ${variants[variant]}`}
      {...props}
    >
      {children}
    </button>
  );
};
```

## Environment Variables

### Required Variables
```
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=SchoolSyncPro
VITE_ENV=development
```

### Usage
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

## Development Setup

### Prerequisites
- Node.js 16+
- npm 8+

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm test
```

### Code Quality
```bash
# Lint code
npm run lint

# Format code
npm run format

# Type checking
npm run type-check
```

## Build & Deployment

### Building for Production
```bash
npm run build
```

### Deployment Options
1. **Static Hosting** (Vercel, Netlify, GitHub Pages)
2. **Docker**
   ```dockerfile
   # Dockerfile
   FROM node:16-alpine as build
   WORKDIR /app
   COPY . .
   RUN npm ci && npm run build

   FROM nginx:alpine
   COPY --from=build /app/dist /usr/share/nginx/html
   EXPOSE 80
   CMD ["nginx", "-g", "daemon off;"]
   ```

### Environment Configuration
- Create `.env.production` file for production variables
- Configure build settings in `vite.config.ts`

## Testing

### Unit Tests
```typescript
// Example test with React Testing Library
import { render, screen } from '@testing-library/react';
import Button from './Button';

test('renders button with correct text', () => {
  render(<Button>Click me</Button>);
  const button = screen.getByText(/click me/i);
  expect(button).toBeInTheDocument();
});
```

### Integration Tests
- Test component interactions
- Mock API responses
- Test form submissions

## Performance Optimization

### Code Splitting
- Route-based code splitting
- Lazy loading components
- Prefetching

### Bundle Analysis
```bash
# Generate bundle analysis
npm run build -- --report
```

## Internationalization (i18n)
- Support for multiple languages
- Locale files in `src/locales/`
- Dynamic language switching

## Accessibility (a11y)
- Semantic HTML
- ARIA attributes
- Keyboard navigation
- Screen reader support

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License
[MIT](LICENSE)
