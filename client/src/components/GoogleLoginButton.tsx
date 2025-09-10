import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';

interface GoogleLoginButtonProps {
  onSuccess?: () => void;
}

export function GoogleLoginButton({ onSuccess }: GoogleLoginButtonProps) {
  const { toast } = useToast();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    console.error('VITE_GOOGLE_CLIENT_ID not found in environment variables');
    return (
      <div className="text-center text-sm text-muted-foreground">
        Google login not configured
      </div>
    );
  }

  const handleSuccess = async (credentialResponse: any) => {
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          credential: credentialResponse.credential,
          clientId: credentialResponse.clientId
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Welcome to TuneHeadz!",
          description: "Successfully signed in with Google",
        });
        
        // Invalidate auth queries to refresh user state
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        
        if (onSuccess) {
          onSuccess();
        } else {
          window.location.href = '/';
        }
      }
    } catch (error) {
      console.error('Google auth error:', error);
      toast({
        title: "Sign in failed",
        description: "Unable to sign in with Google. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleError = () => {
    toast({
      title: "Sign in failed",
      description: "Google sign in was cancelled or failed.",
      variant: "destructive",
    });
  };

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        size="large"
        theme="outline"
        text="signin_with"
        data-testid="button-google-login"
        width="100%"
      />
    </GoogleOAuthProvider>
  );
}