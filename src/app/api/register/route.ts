import { NextResponse } from 'next/server';
import { createUser, findUserByUsername, findUserByEmail } from '@/lib/user';

export async function POST(request: Request) {
  try {
    console.log('POST /api/register called');
    
    // Log request headers
    console.log('Request headers:', Object.fromEntries(request.headers));
    
    // Try to parse the request body
    let userData;
    try {
      const contentType = request.headers.get('content-type');
      console.log('Content-Type header:', contentType);
      
      if (!contentType || !contentType.includes('application/json')) {
        console.log('Invalid Content-Type. Expected application/json, got:', contentType);
        return NextResponse.json(
          { 
            error: 'Invalid Content-Type. Expected application/json, got: ' + contentType,
            details: 'Make sure to set the Content-Type header to application/json'
          },
          { status: 400 }
        );
      }
      
      const text = await request.text();
      console.log('Request body text (first 200 chars):', text.substring(0, 200));
      
      if (!text) {
        console.log('Empty request body');
        return NextResponse.json(
          { error: 'Empty request body' },
          { status: 400 }
        );
      }
      
      userData = JSON.parse(text);
      console.log('User data parsed successfully:', { 
        username: userData.username,
        email: userData.email,
        passwordLength: userData.password?.length
      });
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return NextResponse.json(
        { 
          error: 'Invalid request body: ' + (parseError as Error).message,
          details: 'The request body must be valid JSON'
        },
        { status: 400 }
      );
    }
    
    const { username, email, password } = userData;

    // Validate input
    if (!username || !email || !password) {
      console.log('Validation failed: Username, email, and password are required');
      return NextResponse.json(
        { error: 'Username, email, and password are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    console.log('Checking if username already exists:', username);
    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      console.log('Username already exists:', username);
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 409 }
      );
    }

    console.log('Checking if email already registered:', email);
    const existingEmail = await findUserByEmail(email);
    if (existingEmail) {
      console.log('Email already registered:', email);
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create new user
    console.log('Creating new user:', { username, email });
    const newUser = await createUser({ username, email, password });
    
    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser;
    
    console.log('User created successfully:', newUser.id);
    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : 'No stack trace available';
    
    console.error('Full error stack:', errorStack);
    
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + errorMessage,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}