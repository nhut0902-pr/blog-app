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

## Deployment to Vercel

1. Push the code to a GitHub repository
2. Connect the repository to Vercel
3. Set the following environment variables in Vercel:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `JWT_SECRET` - Your JWT secret key
4. Deploy the application

## Environment Variables

Create a `.env.local` file with the following variables:

```
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret_key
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