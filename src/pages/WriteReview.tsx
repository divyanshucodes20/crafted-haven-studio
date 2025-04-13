
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useWriteReviewMutation } from "@/redux/api/userReviewAPI";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Camera, Check, Loader, Star, Upload } from "lucide-react";

const WriteReview = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  const [writeReview, { isLoading }] = useWriteReviewMutation();

  // Form state
  const [userName, setUserName] = useState(user?.name || "");
  const [userEmail, setUserEmail] = useState(user?.email || "");
  const [reviewDescription, setReviewDescription] = useState("");
  const [userPicture, setUserPicture] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(user?.photo || null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUserPicture(file);
      // Create a preview URL for the image
      const previewUrl = URL.createObjectURL(file);
      setPreviewImage(previewUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!userName.trim()) {
      return toast.error("Please enter your name");
    }
    
    if (!userEmail.trim() || !userEmail.includes("@")) {
      return toast.error("Please enter a valid email");
    }
    
    if (reviewDescription.trim().length < 10) {
      return toast.error("Please write a detailed review (at least 10 characters)");
    }
    
    if (!userPicture && !user?.photo) {
      return toast.error("Please upload your photo");
    }
    
    try {
      // Create form data to include the image
      const formData = new FormData();
      formData.append("userName", userName);
      formData.append("userEmail", userEmail);
      formData.append("reviewDescription", reviewDescription);
      
      // If user is logged in and hasn't chosen a new image, use existing photo
      if (user?.photo && !userPicture) {
        formData.append("userPicture", user.photo);
      } else if (userPicture) {
        formData.append("userPicture", userPicture);
      }
      
      // Set uploaded status based on whether user is logged in
      formData.append("uploaded", user ? "true" : "false");
      
      const response = await writeReview(formData).unwrap();
      
      toast.success("Thank you for your review!");
      navigate("/");
    } catch (error) {
      toast.error("Failed to submit review. Please try again.");
    }
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <Card className="max-w-2xl mx-auto shadow-lg border-sage/20">
        <CardHeader className="bg-gradient-to-r from-terracotta to-coral text-white">
          <CardTitle className="font-serif text-2xl md:text-3xl">Share Your Experience</CardTitle>
          <CardDescription className="text-white/80">
            We love hearing from our customers! Your feedback helps us improve.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pt-6 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name</Label>
                  <Input 
                    id="name" 
                    value={userName} 
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name" 
                    className="border-sage/30"
                    disabled={!!user}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={userEmail} 
                    onChange={(e) => setUserEmail(e.target.value)} 
                    placeholder="your@email.com"
                    className="border-sage/30"
                    disabled={!!user}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="review">Your Review</Label>
                <Textarea 
                  id="review" 
                  value={reviewDescription} 
                  onChange={(e) => setReviewDescription(e.target.value)} 
                  placeholder="Tell us about your experience with our products..."
                  className="min-h-32 border-sage/30"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="photo">Your Photo</Label>
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0">
                    {previewImage ? (
                      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-terracotta/20">
                        <img 
                          src={previewImage} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-sage/10 flex items-center justify-center border-2 border-dashed border-sage/30">
                        <Camera className="text-sage/50" size={32} />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-grow">
                    <Input 
                      id="photo" 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageChange}
                      className="border-sage/30"
                      disabled={isLoading}
                    />
                    <p className="text-sm text-navy/60 mt-2">
                      {user ? 
                        "Upload a new photo or we'll use your profile picture" : 
                        "Please upload a photo to be featured in our testimonials"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <CardFooter className="flex justify-end px-0">
              <Button 
                type="submit" 
                className="bg-terracotta hover:bg-terracotta/90 w-full sm:w-auto"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Star className="mr-2 h-4 w-4" />
                    Submit Review
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default WriteReview;
