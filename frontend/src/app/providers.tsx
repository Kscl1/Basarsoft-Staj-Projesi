import { StrictMode } from 'react';

interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Application Providers
 * Global providers for the application (context, theme, etc.)
 */
export default function Providers({ children }: ProvidersProps) {
  return (
    <StrictMode>
      {/* TODO: Add global providers here as needed */}
      {/* <ThemeProvider> */}
      {/* <AuthProvider> */}
      {/* <QueryProvider> */}
      {children}
      {/* </QueryProvider> */}
      {/* </AuthProvider> */}
      {/* </ThemeProvider> */}
    </StrictMode>
  );
}
