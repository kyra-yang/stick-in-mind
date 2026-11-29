import { useEffect } from "react";
import { Card } from "../components/Card";
import "../components/GoogleLoginButton.css";
import { GoogleLoginButton } from "../components/GoogleLoginButton";

export default function LoginPage() {
    useEffect(() => {
        document.title = "Log In - Stick-in-Mind";
    }, []);

    const handleGoogleLogin = () => {
        window.location.href =
            "http://localhost:8080/oauth2/authorization/google";
    };

    return (
      <Card popup padding="lg" variant="elevated">
        <h1 className="text-4xl font-bold">
            Stick-in-Mind
        </h1>

        <GoogleLoginButton onClick={handleGoogleLogin} />
      </Card>
    );
}