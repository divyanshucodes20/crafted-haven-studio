import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useDispatch } from "react-redux";
import { userExist } from "@/redux/reducer/userReducer";
import { useNavigate } from "react-router-dom";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { loginWithEmailPassword, loginWithGoogle, registerWithEmailPassword } from "@/redux/api/userAPI";

const Login = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [isSignup, setIsSignup] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const emailPasswordLoginHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (isSignup && name === "") {
      toast.error("Please enter your name");
      return;
    }

    try {
      setLoading(true);
      
      if (isSignup) {
        // Create new account
        const user = await registerWithEmailPassword(email, password, name);
        dispatch(userExist(user));
        toast.success("Account created successfully!");
      } else {
        // Login existing user
        const user = await loginWithEmailPassword(email, password);
        dispatch(userExist(user));
        toast.success("Logged in successfully!");
      }
      navigate("/");
      
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    try {
      setLoading(true);
      const user = await loginWithGoogle(); 
      dispatch(userExist(user));
      navigate("/");
      toast.success("Logged in successfully!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <Card className="w-full max-w-md p-4 md:p-8 shadow-md rounded-lg bg-white">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center font-semibold">
            {isSignup ? "Create an Account" : "Login"}
          </CardTitle>
          <CardDescription className="text-center">
            {isSignup
              ? "Enter your details to create an account"
              : "Enter your email and password to login"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={emailPasswordLoginHandler}>
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="Enter your email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                placeholder="Enter your password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <CardFooter>
              <Button
                type="submit"
                className="w-full bg-terracotta text-white hover:bg-terracotta/90"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Please wait
                  </>
                ) : (
                  isSignup ? "Create Account" : "Login"
                )}
              </Button>
            </CardFooter>
          </form>
          <div className="flex items-center justify-between py-3">
            <div className="border-t border-gray-300 flex-grow"></div>
            <span className="mx-4 text-gray-500 text-sm">OR</span>
            <div className="border-t border-gray-300 flex-grow"></div>
          </div>
          <Button
            className="w-full bg-navy text-white hover:bg-navy/90"
            onClick={googleLoginHandler}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : (
              "Login with Google"
            )}
          </Button>
        </CardContent>
        <div className="text-center mt-4">
          <Button variant="link" onClick={() => setIsSignup((prev) => !prev)}>
            {isSignup
              ? "Already have an account? Login"
              : "Don't have an account? Create one"}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Login;
