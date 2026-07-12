import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {toast} from "sonner"
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userExist } from "@/redux/reducer/userReducer";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { MessageResponse } from "@/types/api-types";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../../firebase";
import { useLoginMutation, useExistingUserMutation, getCurrentUser } from "@/redux/api/userAPI";

// Zod validation schema for Signup (DOB & Gender)
const signupSchema = z.object({
  gender: z.string().min(1, "Gender is required"),
  dob: z.string().min(1, "Date of Birth is required"),
  contactNumber: z
    .string()
    .regex(/^\d{10}$/, "Enter a valid 10-digit mobile number"),
});

// Type inference for Signup form
type SignupValues = z.infer<typeof signupSchema>;

const Login = () => {
  const [tab, setTab] = useState<"login" | "signup">("login");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // State for gender and dob, initially set to null
  const [gender, setGender] = useState<string | null>(null);
  const [dob, setDob] = useState<string | null>(null);

  const [login, { isLoading: isLoadingNew }] = useLoginMutation();
  const [existingUser, { isLoading: isLoadingExist }] = useExistingUserMutation();

  // Signup form (gender and dob)
  const signupForm = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      gender: gender ?? "",
      dob: dob ?? "",
      contactNumber: "",
    },
  });

  // Update gender and dob state when the user selects values
  const handleGenderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGender(e.target.value);
  };

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDob(e.target.value);
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const { user } = await signInWithPopup(auth, provider);

      let res;
      
      if (tab === "login") {
        // For sign-in, send only _id to the backend
        res=await existingUser();
      } else {
        // For signup, send all user details
        res=await login({
          gender: gender ?? "",
          dob: dob ?? "",
          contactNumber: signupForm.getValues("contactNumber")
        });
      }

      // if ("data" in res) {
        // if (res.data) {
        //   dispatch(
        //     userExist({
        //       name: user.displayName!,
        //       email: user.email!,
        //       photo: user.photoURL!,
        //       gender: gender ?? "",
        //       role: "user",
        //       dob: dob ?? "",
        //       _id: user.uid,
        //       contactNumber: signupForm.getValues("contactNumber")
        //     })
          // );
          // toast.success(res.data.message)
          // navigate("/");
        // }
      // } else {
      //   const error = res.error as FetchBaseQueryError;
      //   const message =
      //     (error.data as MessageResponse).message || "Google login failed";
      //   toast.error(message);
      // }
      if ("data" in res) {
        const currentUser = await getCurrentUser();
        dispatch(userExist(currentUser.user));
  toast.success(res.data.message);
  navigate("/");
} else {
  const error = res.error as FetchBaseQueryError;
  toast.error(
    (error.data as MessageResponse)?.message ?? "Google login failed"
  );
}
    } catch (error) {
      toast.error("Google login failed. Please try again.");
    }
  };

  return (
    <main className="flex-grow container mx-auto px-6 py-12 flex flex-col items-center justify-center">
      <div className="text-center mb-8">
        <h1 className="font-serif text-4xl font-semibold mb-2 text-terracotta">
          Welcome
        </h1>
        <p className="text-navy/70 max-w-md mx-auto">
          Sign in to your account or create a new one to keep track of your orders and receive exclusive offers.
        </p>
      </div>

      <div className="w-full max-w-md">
        <Tabs
          defaultValue="login"
          value={tab}
          onValueChange={(v) => setTab(v as "login" | "signup")}
          className="w-full"
        >
          <TabsList className="grid grid-cols-2 mb-8">
            <TabsTrigger value="login">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Create Account</TabsTrigger>
          </TabsList>

          {/* Login Tab */}
          <TabsContent value="login">
            <Card className="border-sage/20">
              <CardHeader>
                <CardTitle className="font-serif">Sign In</CardTitle>
                <CardDescription>
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full border-sage/30"
                  onClick={handleGoogleLogin}
                  disabled={isLoadingExist}
                >
                  {isLoadingExist ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-terracotta" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    <>
                      <svg
                        className="mr-2 h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 488 512"
                      >
                        <path d="M488 261.8C488 403.3 ..." />
                      </svg>
                      Google
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Signup Tab */}
          <TabsContent value="signup">
            <Card className="border-sage/20">
              <CardHeader>
                <CardTitle className="font-serif">Create Account</CardTitle>
                <CardDescription>
                  Enter your details to create an account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...signupForm}>
                  <form
                    onSubmit={signupForm.handleSubmit(handleGoogleLogin)}
                    className="space-y-6"
                  >
                  <FormField
  control={signupForm.control}
  name="contactNumber"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Contact Number</FormLabel>
      <FormControl>
        <div className="flex">
          <div className="flex items-center px-3 border border-r-0 rounded-l-md bg-muted text-sm">
            +91
          </div>
          <Input
            {...field}
            type="tel"
            maxLength={10}
            placeholder="9876543210"
            className="rounded-l-none"
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              field.onChange(value);
            }}
          />
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
                    <FormField
                      control={signupForm.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gender</FormLabel>
                          <FormControl>
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  value="male"
                                  checked={gender === "male"}
                                onChange={(e) => {
  field.onChange(e.target.value);
  setGender(e.target.value);
}}
                                />
                                Male
                              </label>
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  value="female"
                                  checked={gender === "female"}
                                  onChange={(e) => {
  field.onChange(e.target.value);
  setGender(e.target.value);
}}
                                />
                                Female
                              </label>
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  value="other"
                                  checked={gender === "other"}
                                  onChange={(e) => {
  field.onChange(e.target.value);
  setGender(e.target.value);
}}
                                />
                                Other
                              </label>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signupForm.control}
                      name="dob"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Birth</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              value={dob ?? ""}
                              onChange={(e) => {
  field.onChange(e.target.value);
  setDob(e.target.value);
}}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                    type="submit"
                      variant="outline"
                      className="w-full border-sage/30"
                      disabled={isLoadingNew}
                    >
                      {isLoadingNew ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-terracotta" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Creating account...
                        </span>
                      ) : (
                        <>
                          <svg
                            className="mr-2 h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 488 512"
                          >
                            <path d="M488 261.8C488 403.3 ..." />
                          </svg>
                          Sign up with Google
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
};

export default Login;