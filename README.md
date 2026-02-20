# DataZen - Secure Cloud Storage Platform

![Next.js](https://img.shields.io/badge/Next.js-15.3.3-black)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)
![AWS](https://img.shields.io/badge/AWS-Deployed-orange)

## 🚀 Overview

DataZen is a production-ready, enterprise-grade cloud storage and file management platform built with modern web technologies. It provides secure file storage with encryption, real-time collaboration, comprehensive admin controls, and automated user management—all deployed on AWS infrastructure.

## ✨ Key Features

### 🔐 Security & Authentication
- **Multi-layer Authentication**: Secure JWT-based session management with browser fingerprinting
- **File Encryption**: End-to-end encryption for stored files with AES-256
- **IP Session Management**: Single-session enforcement per IP address
- **CAPTCHA Protection**: Logic-based security puzzles to prevent automated attacks
- **Cookie-based Authentication**: Secure, httpOnly cookies with CSRF protection

### 📁 File Management
- **Encrypted Storage**: All files encrypted at rest across multiple storage tiers (Storage-1, Storage-2, Storage-3)
- **Multi-format Support**: Documents, images, videos, audio files, and archives
- **File Preview**: In-browser preview for images, PDFs, and text files
- **Chunk Upload**: Large file support with chunked uploads and progress tracking
- **Trash Management**: 30-day retention with automated cleanup

### 👥 User Management
- **Dual Account Types**: 
  - Permanent accounts with full access
  - Temporary accounts with auto-expiration (24h-30d)
- **Storage Quotas**: Customizable per-user storage limits with real-time tracking
- **Bulk Operations**: Create, modify, and delete multiple users simultaneously
- **Activity Logging**: Comprehensive audit trail of all user actions

### 📊 Admin Dashboard
- **Real-time Analytics**: User statistics, storage usage, file type distribution
- **User Administration**: Create/edit/delete users, change passwords, set quotas
- **Session Monitoring**: View active sessions, force logouts, detect inactive users
- **Notification System**: Broadcast messages to all users or specific groups
- **Maintenance Mode**: System-wide maintenance scheduling with user notifications
- **Forgot Password Management**: Admin approval workflow for password reset requests

### 🔄 Real-time Features
- **WebSocket Integration**: Real-time updates via Socket.io
- **Voice & Video**: Browser-based voice/video communication (powered by Vosk)
- **Live Notifications**: Instant push notifications for system events
- **Session Displacement**: Automatic handling of concurrent login attempts

### 🛠️ System Management
- **Automated Cleanup**: Scheduled jobs for expired accounts, sessions, and trash
- **Storage Recalculation**: Background workers to maintain accurate storage metrics
- **Database Migrations**: Automated schema updates and data migrations
- **Health Monitoring**: API health checks and system status endpoints
- **Public Access Control**: Toggle public file sharing on/off system-wide

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 15.3.3 (React 19), Tailwind CSS 4
- **Backend**: Node.js 20, Next.js API Routes
- **Database**: MongoDB 7.0 with Mongoose ODM
- **Real-time**: Socket.io 4.8.1
- **File Processing**: Crypto, bcryptjs for encryption/hashing
- **UI Components**: Lucide React icons, Recharts for analytics
- **Voice/Video**: Vosk-browser, Simple-peer

### Infrastructure
- **Hosting**: AWS EC2 (m7i-flex.large, 2 vCPU, 8GB RAM)
- **Storage**: 
  - 30GB gp3 root volume
  - 100GB gp3 dedicated MongoDB volume
  - Local EBS for file storage tiers
- **Containerization**: Docker with multi-stage builds
- **Reverse Proxy**: Nginx Alpine for SSL termination and routing
- **Orchestration**: Docker Compose with health checks

### Services Architecture
```
┌─────────────────┐
│   Nginx (80)    │ ── Reverse Proxy & SSL
└────────┬────────┘
         │
    ┌────┴────┬─────────┬──────────┐
    │         │         │          │
┌───▼───┐ ┌──▼──┐ ┌────▼────┐ ┌───▼────┐
│  App  │ │Socket│ │Scheduler│ │ MongoDB│
│ :3000 │ │:3001 │ │(Worker) │ │ :27017 │
└───────┘ └─────┘ └─────────┘ └────────┘
```

## 📂 Project Structure

```
datazen/
├── app/                      # Next.js App Router
│   ├── admin/               # Admin dashboard pages
│   ├── user/                # User portal pages
│   ├── api/                 # API routes
│   └── components/          # Shared React components
├── model/                   # Mongoose schemas
├── utils/                   # Helper functions & middleware
├── config/                  # Database configuration
├── scripts/                 # Automated maintenance scripts
├── public/                  # Static assets & service workers
├── server.js               # Custom Node.js server
└── docker-compose.yml      # Container orchestration
```

## 🔒 Security Features

- **Session Management**: Browser fingerprinting + IP validation
- **Password Security**: Bcrypt hashing with salt rounds
- **File Encryption**: AES-256 encryption for all uploaded files
- **CSRF Protection**: Token-based validation for state-changing operations
- **Rate Limiting**: API throttling to prevent abuse
- **Input Validation**: Server-side validation on all endpoints
- **SQL Injection Protection**: MongoDB's parameterized queries
- **XSS Prevention**: Content sanitization and CSP headers

## 📊 Database Schema

### Collections
- **users**: User accounts with credentials and settings
- **temporaryUsers**: Time-limited accounts with expiration
- **admins**: Administrator accounts
- **sessions**: Active user sessions with device info
- **filedetails**: Encrypted file metadata
- **folders**: Folder structure and organization
- **activitylogs**: Comprehensive audit trail
- **notifications**: User notifications queue
- **forgotpasswords**: Password reset requests
- **publicaccesssettings**: System-wide configuration
- **maintenancesettings**: Scheduled maintenance windows

## 🚀 Deployment

### Docker Deployment
```bash
# Build and run all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Scale services
docker-compose up -d --scale socket=2
```

### AWS Deployment
- Automated CI/CD with Docker Hub
- Blue-green deployment strategy
- Auto-restart on reboot via systemd
- Automated backups to S3
- CloudWatch monitoring

## 📈 Performance Metrics

- **Load Time**: < 2s for dashboard (production build)
- **File Upload**: Chunked uploads up to 5GB
- **Concurrent Users**: Supports 100+ simultaneous connections
- **Database Queries**: Optimized with MongoDB indexes
- **WebSocket Latency**: < 100ms for real-time updates
- **Storage Efficiency**: 1:1 encryption overhead ratio

## 🔧 Configuration

### Environment Variables
- `MONGODB_URI`: Database connection string
- `JWT_SECRET`: Token signing key
- `ENCRYPTION_PASSWORD`: File encryption key
- `NODE_ENV`: Environment mode (development/production)
- `PORT`: Application port (default: 3000)

### System Requirements
- Node.js 20+
- MongoDB 7.0+
- 4GB RAM minimum
- 50GB storage minimum

## 📝 API Documentation

### Authentication Endpoints
- `POST /api/admin/login` - Admin authentication
- `POST /api/user/auth/login` - User authentication
- `POST /api/logout` - Session termination

### File Operations
- `POST /api/user/upload` - File upload with encryption
- `GET /api/user/files` - List user files
- `DELETE /api/user/delete` - Move files to trash
- `POST /api/user/download` - Decrypt and download files

### Admin Operations
- `GET /api/admin/users` - List all users
- `POST /api/admin/users` - Create new user
- `PUT /api/admin/users` - Update user details
- `DELETE /api/admin/users` - Delete user account
- `POST /api/admin/send-notification` - Broadcast message

## 🎯 Use Cases

- **Personal Cloud Storage**: Secure alternative to Google Drive/Dropbox
- **Enterprise File Sharing**: Department-level file management
- **Educational Platforms**: Student account management with auto-expiry
- **Temporary Collaboration**: Time-limited access for contractors
- **Secure Document Storage**: HIPAA/GDPR compliant file handling

## 🛡️ Compliance & Standards

- **Data Privacy**: GDPR-compliant data handling
- **Encryption**: AES-256 encryption at rest
- **Access Control**: Role-based permissions (RBAC)
- **Audit Trail**: Comprehensive activity logging
- **Session Security**: OWASP session management best practices

## 📧 Contact & Access

This repository contains only sample files demonstrating the project's architecture and capabilities. The complete production-ready codebase includes:

- Full API implementation with 50+ endpoints
- Advanced file management features
- Real-time collaboration tools
- Comprehensive admin dashboard
- Production-grade security measures
- Extensive test coverage
- Deployment automation scripts

**To access the complete project or discuss collaboration:**

📧 Email: krishjain710@gmail.com

---

## 📜 License

This project is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

## 🙏 Acknowledgments

Built with modern web technologies and best practices for enterprise-grade applications. Special attention to security, scalability, and user experience.

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Status**: Production Deployed ✅
