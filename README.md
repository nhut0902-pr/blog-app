# Blog Application

A full-featured blog application with admin and user sections, authentication, comments, likes, and file uploads.

## Features

- User authentication (registration and login)
- Admin panel with password protection
- Blog post creation with image uploads
- Comment system with reply functionality (@mentions)
- Like functionality (hearts)
- Share posts
- User dashboard with notifications
- Comment history
- Admin statistics dashboard

## Tech Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS
- PostgreSQL database
- JSON Web Tokens (JWT) for authentication
- Bcrypt for password hashing
- Cloudinary for file storage

## Deployment to Vercel

1. Create a new repository on GitHub
2. Push the code to your GitHub repository:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
   git branch -M main
   git push -u origin main
   ```
3. Go to [Vercel](https://vercel.com) and sign in
4. Click "New Project"
5. Import your GitHub repository
6. In the configuration step, add the following environment variables:
   - `DATABASE_URL`: `postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`
   - `JWT_SECRET`: A secure random string for production (different from development)
   - `CLOUDINARY_CLOUD_NAME`: `dl8tczibo`
   - `CLOUDINARY_API_KEY`: `624764895987835`
   - `CLOUDINARY_API_SECRET`: `nxzT0zGOdSpODtqdKwLx0GNLH6k`
7. Click "Deploy" and wait for the deployment to complete

## Environment Variables

Create a `.env.local` file with the following variables:

```
DATABASE_URL=postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=dl8tczibo
CLOUDINARY_API_KEY=624764895987835
CLOUDINARY_API_SECRET=nxzT0zGOdSpODtqdKwLx0GNLH6k
```

## Database Initialization

After deployment, run the database initialization scripts:

```bash
node init-db.js
node migrate-db.js
node create-admin.js
```

## Development

To run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.