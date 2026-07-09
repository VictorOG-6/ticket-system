"use client";

import { setAuthToken } from "@/utils/auth";
import { $http } from "@/utils/http";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import z from "zod";

const LoginSchema = z.object({
  username: z.string().min(1, { message: "Username is required" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }),
});

type LoginFormFields = z.infer<typeof LoginSchema>;

const Login = () => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const form = useForm<LoginFormFields>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
    mode: "onChange",
  });

  const onSubmit: SubmitHandler<LoginFormFields> = async (values) => {
    const userPayload = {
      username: values.username,
      password: values.password,
    };

    try {
      const res = await $http.post("/auth/login", userPayload);
      setAuthToken(res.data.token);
      router.push("/admin");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section>
      <h1>Login</h1>
      <form action="" onSubmit={form.handleSubmit(onSubmit)}>
        <div>
          <label htmlFor="username">Username</label>
          <input
            type="text"
            required
            placeholder="Enter username"
            {...form.register("username")}
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            required
            placeholder="Enter password"
            {...form.register("password")}
          />
        </div>
        {error && <p className="text-red-500">{error}</p>}
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>
    </section>
  );
};

export default Login;
