
import { MessageResponse, UserResponse } from "../../types/api-types";
import { User } from "../../types/types";
import { auth } from "../../../firebase";
import { signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import axios from "axios";
import { server } from "../store";

// Create a new user
export const createUser = async (id: string, name: string, photo: string, email: string, role: string): Promise<UserResponse> => {
  try {
    const { data } = await axios.post<UserResponse>(
      `${server}/api/v1/user/new`,
      {
        _id: id,
        name,
        email,
        photo,
        role,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return data;
  } catch (error: any) {
    throw error.response?.data?.message || error.message;
  }
};

// Get user with ID
export const getUser = async (id: string): Promise<UserResponse> => {
  try {
    const { data } = await axios.get<UserResponse>(`${server}/api/v1/user/${id}`);
    return data;
  } catch (error: any) {
    throw error.response?.data?.message || error.message;
  }
};

// Sign in existing user
export const signInUser = async (id: string): Promise<MessageResponse> => {
  try {
    const { data } = await axios.post<MessageResponse>(
      `${server}/api/v1/user/exist`,
      { _id: id },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return data;
  } catch (error: any) {
    throw error.response?.data?.message || error.message;
  }
};

// Login with a Google account
export const loginWithGoogle = async (): Promise<User> => {
  try {
    const provider = new GoogleAuthProvider();
    const { user } = await signInWithPopup(auth, provider);

    const { displayName, photoURL, uid, email } = user;

    if (!displayName || !photoURL || !email)
      throw new Error("Missing information from Google Auth");

    // Call API for existing user
    try {
      await signInUser(uid);
      // User exists, get their information
      const data = await getUser(uid);
      return data.user;
    } catch (error) {
      // User doesn't exist, create new account
      const res = await createUser(uid, displayName, photoURL, email, "user");
      return res.user;
    }
  } catch (error: any) {
    throw error;
  }
};

// Login with email & password
export const loginWithEmailPassword = async (email: string, password: string): Promise<User> => {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    
    // Call API for existing user
    try {
      await signInUser(user.uid);
      // User exists, get their information
      const data = await getUser(user.uid);
      return data.user;
    } catch (error) {
      throw new Error("User not found. Please create an account.");
    }
  } catch (error: any) {
    throw error;
  }
};

// Register with email & password
export const registerWithEmailPassword = async (email: string, password: string, name: string): Promise<User> => {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);

    // Generate a default photo URL if user doesn't have one
    const photoURL = user.photoURL || `https://ui-avatars.com/api/?name=${name}&background=random&color=fff`;

    // Create user in our backend
    const res = await createUser(user.uid, name, photoURL, email, "user");
    return res.user;
  } catch (error: any) {
    throw error;
  }
};
