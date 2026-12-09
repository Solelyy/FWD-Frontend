"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormMessage } from "@/components/ui/form-message";
import { AddAccountFormValues } from "@/features/account-management/types/add-account";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { UserRole } from "@/lib/types/roles";

import { useCreateAccount } from "../hooks/useAccountMutations";

type AddAccountFormProps = {
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  role: UserRole.ADMIN | UserRole.EMPLOYEE;
};

export function AddAccountForm({ setOpen, role }: AddAccountFormProps) {
  const roleLabel = role === UserRole.ADMIN ? "Admin" : "Employee";
  const {
    register,
    reset,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AddAccountFormValues>();

  const createAccountMutation = useCreateAccount();
  const requiredLabel = (label: string) => (
    <>
      {label}{" "}
      <span className="text-destructive" aria-hidden="true">
        *
      </span>
    </>
  );

  const onSubmit = async (data: AddAccountFormValues) => {
    createAccountMutation.mutate(
      { data, role },
      {
        onSuccess: () => {
          toast.success(`${roleLabel} created successfully!`);
          reset();
          setOpen(false);
        },
        onError: (err) => {
          if (err.message.includes("Employee ID")) {
            setError("employeeId", { type: "server", message: err.message });
          } else if (err.message.includes("Email")) {
            setError("email", { type: "server", message: err.message });
          } else {
            toast.error(err.message || `Failed to create ${roleLabel}`);
          }
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FieldGroup>
        <div className="flex flex-col md:flex-row gap-4">
          <Field>
            <FieldLabel>{requiredLabel("First Name")}</FieldLabel>
            <Input
              placeholder="Juan"
              {...register("firstname", { required: "First name is required" })}
            />
            {errors.firstname && (
              <FormMessage variant="error" message={errors.firstname.message} />
            )}
          </Field>

          <Field>
            <FieldLabel>{requiredLabel("Last Name")}</FieldLabel>
            <Input
              placeholder="Dela Cruz"
              {...register("lastname", { required: "Last name is required" })}
            />
            {errors.lastname && (
              <FormMessage variant="error" message={errors.lastname.message} />
            )}
          </Field>
        </div>

        <Field>
          <FieldLabel>{requiredLabel("Employee ID")}</FieldLabel>
          <Input
            placeholder="ex: FWD123"
            {...register("employeeId", {
              required: "Employee ID is required",
              onChange: (e) => (e.target.value = e.target.value.toUpperCase()),
            })}
          />
          {errors.employeeId && (
            <FormMessage variant="error" message={errors.employeeId.message} />
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor="account-email">
            {requiredLabel("Email")}
          </FieldLabel>
          <Input
            id="account-email"
            type="email"
            placeholder="juandelacruz@gmail.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "account-email-error" : undefined}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/,
                message:
                  "Enter a valid email address (e.g., juandelacruz@gmail.com)",
              },
            })}
          />
          {errors.email && (
            <div id="account-email-error">
              <FormMessage variant="error" message={errors.email.message} />
            </div>
          )}
        </Field>

        <Field>
          <Button
            type="submit"
            className="w-full"
            disabled={createAccountMutation.isPending}
          >
            {createAccountMutation.isPending
              ? `Creating ${roleLabel}...`
              : `Create ${roleLabel}`}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
