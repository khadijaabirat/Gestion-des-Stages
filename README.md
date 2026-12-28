# NexusIntern Platform

A modern full-stack internship management platform built with Laravel and Next.js, following 2026 professional standards.

## 🎯 Overview

NexusIntern connects students with internship opportunities through an intelligent matching system. Features include real-time messaging, application tracking, and comprehensive profile management.

## 🏗️ Architecture

```
nexusintern-platform/
├── backend/           # Laravel 11 REST API
├── frontend/          # Next.js 14+ App Router
├── docs/              # Project documentation
└── scripts/           # Build and deployment scripts
```

## 🚀 Tech Stack

### Backend
- **Framework**: Laravel 11
- **Database**: MySQL / SQLite
- **Authentication**: Laravel Sanctum
- **Real-time**: Laravel Reverb
- **API Docs**: Swagger/OpenAPI

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI**: shadcn/ui + Framer Motion
- **HTTP**: Axios
- **State**: React Hooks + Context

## 📦 Features

### For Students
- ✅ Browse internship opportunities
- ✅ Apply with one click
- ✅ Track application status (Kanban board)
- ✅ Real-time messaging with companies
- ✅ Profile and CV management
- ✅ Bookmark favorite opportunities

### For Companies
- ✅ Post internship opportunities
- ✅ Manage candidate applications
- ✅ Direct messaging with candidates
- ✅ Application filtering and sorting

### Platform Features
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Real-time notifications
- ✅ Responsive design (mobile-first)
- ✅ Advanced search and filters
- ✅ File upload (CVs, documents)

## 🛠️ Installation

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL or SQLite
- Git

### Quick Start

1. **Clone the repository**
```bash
git clone <repository-url>
cd "Gestion de Stages"
```

2. **Setup Backend**
```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve --port=8000
```

3. **Setup Frontend**
```bash
cd ../frontend
npm install
copy .env.local.example .env.local
npm run dev
```

4. **Access the application**
- Frontend: [http://localhost:3003](http://localhost:3003)
- Backend API: [http://localhost:8000/api](http://localhost:8000/api)
- API Docs: [http://localhost:8000/api/documentation](http://localhost:8000/api/documentation)

## 📁 Project Structure

### Frontend (`/frontend`)
```
src/
├── app/              # Next.js App Router pages
│   ├── (auth)/      # Authentication routes
│   ├── (student)/   # Student portal
│   └── (company)/   # Company portal
├── components/       # React components
├── services/api/     # API client and services
├── hooks/           # Custom React hooks
├── types/           # TypeScript definitions
├── config/          # Configuration
└── lib/             # Utilities
```

### Backend (`/backend`)
```
app/
├── Http/
│   ├── Controllers/Api/  # API endpoints
│   ├── Requests/        # Validation
│   └── Resources/       # Response transformers
├── Models/              # Database models
├── Services/            # Business logic
└── Providers/           # Service providers
```

## 🔧 Development

### Backend Commands
```bash
php artisan serve         # Start server
php artisan migrate       # Run migrations
php artisan test          # Run tests
php artisan pint          # Format code
```

### Frontend Commands
```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run lint             # Run linter
npm run type-check       # Check TypeScript
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
php artisan test
php artisan test --coverage
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:e2e
```

## 📊 Database Schema

### Core Tables
- `users` - User accounts (students, companies)
- `offre_stages` - Internship opportunities
- `candidatures` - Applications
- `conversations` - Chat conversations
- `messages` - Messages
- `cvs` - Student CVs
- `skills` - Skills catalog

## 🔐 Environment Variables

### Backend (`.env`)
```env
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nexusintern
DB_USERNAME=root
DB_PASSWORD=
```

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_URL=http://localhost:3003
```

## 🚢 Deployment

### Production Build

**Backend:**
```bash
cd backend
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

### Docker Deployment
```bash
docker-compose up -d
```

#### Google sign-in (local Docker)

The Google button is enabled by default for student accounts. To complete OAuth:

1. Create an OAuth 2.0 Client ID in Google Cloud and add this authorized redirect URI (replace `8000` if `NEXUS_API_PORT` is different in `.env`):
   `http://localhost:8000/auth/google/callback`
2. Put the credentials in the ignored local file `backend/docker.env`:
   ```dotenv
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```
3. Start or refresh the services with `docker compose up -d --build web api`.

The frontend runs at `http://localhost:3001`. Keep OAuth credentials out of Git; without them, the button remains visible and reports that Google sign-in is not configured.

#### Public demo catalogue in production

The API container runs pending migrations and then adds or refreshes only the sample public companies and offers each time it starts. This does not reset existing data or add demo logins. For a manual run, use:

```bash
php artisan migrate --force
php artisan db:seed --class=PublicCatalogSeeder --force
```

The public catalogue seeder is repeatable.

## 📚 Documentation

- [API Documentation](./docs/api/)
- [Frontend Architecture](./frontend/README.md)
- [Backend Architecture](./backend/README.md)
- [Deployment Guide](./docs/deployment/)
- [Coding Standards](./docs/development/coding-standards.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📋 Code Standards

### Backend
- Follow PSR-12 coding standards
- Use Laravel best practices
- Add PHPDoc comments
- Write unit tests for services

### Frontend
- Use TypeScript for all files
- Follow React hooks best practices
- Use functional components
- Add JSDoc for complex functions

## 🔍 API Documentation

Full API documentation with Swagger UI:
[http://localhost:8000/api/documentation](http://localhost:8000/api/documentation)

## 🐛 Troubleshooting

### Common Issues

**Backend port already in use:**
```bash
php artisan serve --port=8001
```

**Frontend port conflict:**
```bash
npm run dev -- -p 3004
```

**Database connection failed:**
- Check `.env` database credentials
- Ensure MySQL service is running
- Run `php artisan migrate:fresh`

**Module not found errors:**
```bash
cd frontend
npm install
```

## 📈 Performance

- Frontend: Lighthouse score 95+
- Backend: Response time < 200ms
- Database: Optimized indexes
- Caching: Redis for sessions and cache

## 🔒 Security

- JWT authentication
- CSRF protection
- XSS prevention
- SQL injection protection
- Rate limiting
- Input validation
- Secure file uploads

## 📞 Support

For support, email: support@nexusintern.com

## 📄 License

Private - NexusIntern Platform © 2026

## 🌟 Acknowledgments

Built with modern 2026 standards following best practices from:
- Vercel
- Linear
- Stripe
- Notion

---

**Happy Coding! 🚀**
