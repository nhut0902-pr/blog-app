import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

// Define protected routes
const protectedRoutes = ['/user/dashboard', '/admin'];
const authRoutes = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some(route => pathname.startsWith(route));
  
  // Get token from cookies
  const token = request.cookies.get('token')?.value || '';
  
  // If accessing a protected route without a token, redirect to login
  if (isProtectedRoute && !token) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  
  // If accessing auth routes while logged in, redirect to dashboard
  if (isAuthRoute && token) {
    try {
      // Verify token
      jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      const url = request.nextUrl.clone();
      url.pathname = '/user/dashboard';
      return NextResponse.redirect(url);
    } catch (error) {
      // Token is invalid, allow access to auth routes
    }
  }
  
  // For admin route, we still use the password protection
  if (pathname.startsWith('/admin') && token) {
    // Allow access but the page will still show password protection
    // In a real app, you might want to check for admin role
  }
  
  return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
  matcher: ['/user/dashboard/:path*', '/admin/:path*', '/login', '/register'],
};