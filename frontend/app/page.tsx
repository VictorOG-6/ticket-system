"use client";

import { useCreateTicketContext } from "@/contexts/tickets/create-ticket-context";
import { useCreateTicket } from "@/hooks/use-create-ticket";
import { useUpdateTicket } from "@/hooks/use-update-ticket";
import { TicketCreate, TicketEditableFields, TicketUpdate } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import z from "zod";
import { toast } from "sonner";

const createTicketSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(2, "Subject must be at least 2 characters"),
  description: z.string().min(2, "Description must be at least 2 characters"),
  priority: z.enum(["low", "medium", "high"], {
    message: "Priority must be low, medium or high",
  }),
  status: z
    .enum(["open", "closed", "resolved", "in_progress"], {
      message: "Status must be open, closed, resolved or in_progress",
    })
    .optional(),
});

type CreateTicketFormFields = z.infer<typeof createTicketSchema>;

export default function Home() {
  const { createTicketData, setCreateTicketData, isEditMode, setIsOpen } =
    useCreateTicketContext();
  const { mutate: createTicket, isPending: isCreating } = useCreateTicket();
  const { mutate: updateTicket, isPending: isUpdating } = useUpdateTicket();
  const [isValidSubmit, setIsValidSubmit] = useState<boolean>(false);

  const form = useForm<CreateTicketFormFields>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      description: "",
      priority: "medium",
    },
    mode: "onChange",
  });

  const FORM_STORAGE_KEY = "ticketDetailsForm";

  const {
    formState: { isValid, errors },
  } = form;

  useEffect(() => {
    if (isEditMode && createTicketData.id) {
      form.reset({
        status: createTicketData.status ?? "open",
      });
    }
  }, [isEditMode, createTicketData, form]);

  useEffect(() => {
    if (!isEditMode) {
      const stored = localStorage.getItem(FORM_STORAGE_KEY);
      if (!stored) return;

      try {
        const parsed = JSON.parse(stored);
        form.reset({
          name: parsed.name || "",
          email: parsed.email || "",
          subject: parsed.subject || "",
          description: parsed.description || "",
          priority: parsed.priority || "medium",
        });
      } catch (error) {
        console.error("Failed to parse stored ticket data", error);
        localStorage.removeItem(FORM_STORAGE_KEY);
      }
    }
  }, [isEditMode, form]);

  useEffect(() => {
    if (isEditMode) return;

    const subscription = form.watch((value) => {
      try {
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(value));
      } catch (error) {
        console.error("Failed to store ticket form", error);
      }
    });

    return () => subscription.unsubscribe();
  }, [isEditMode, form]);

  const onSubmit: SubmitHandler<CreateTicketFormFields> = async (values) => {
    const ticketCreatePayload: TicketCreate = {
      name: values.name,
      email: values.email,
      subject: values.subject,
      description: values.description,
      priority: values.priority,
    };

    const ticketUpdatePayload: TicketEditableFields = {
      status: values.status ?? "open",
    };

    if (isEditMode && createTicketData.id) {
      updateTicket(
        {
          ...ticketUpdatePayload,
          id: createTicketData.id,
        },
        {
          onSuccess: () => {
            toast.success("Ticket updated successfully");
            setIsOpen(false);
          },
          onError: (error) => {
            console.error("Update failed", error);
            toast.error("Failed to update ticket");
          },
        },
      );
    } else {
      createTicket(ticketCreatePayload, {
        onSuccess: () => {
          form.reset();
          setIsOpen(false);
          localStorage.removeItem(FORM_STORAGE_KEY);
        },
        onError: (error) => {
          console.error("Create failed", error);
          toast.error("Failed to create ticket");
        },
      });
    }
  };

  const handleClose = () => {
    form.reset();
    localStorage.removeItem(FORM_STORAGE_KEY);
    setIsOpen(false);
  };

  const handleFormError = (errors: any) => {
    console.log("Form validaiton errors:", errors);
    const firstErrorKey = Object.keys(errors)[0];
    if (!firstErrorKey && errors[firstErrorKey]?.message) {
      toast.error(errors[firstErrorKey].message);
    }
  };

  const isSubmitDisabled = isCreating || isUpdating || !isValid;

  return (
    <section>
      <h1>Ticket System</h1>
      <div>
        <form onSubmit={form.handleSubmit(onSubmit, handleFormError)}>
          <div>
            <div>
              <label htmlFor="name">Name</label>
              <input type="text" required {...form.register("name")} />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input type="email" required {...form.register("email")} />
            </div>
            <div>
              <label htmlFor="priority">Priority</label>
              <Controller
                name="priority"
                control={form.control}
                render={({ field }) => (
                  <select
                    value={field.value}
                    onChange={(value) => {
                      if (!value) return;
                      field.onChange(value);
                    }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                )}
              />
            </div>
          </div>
          <div>
            <div>
              <label htmlFor="subject">Subject</label>
              <input type="text" required {...form.register("subject")} />
            </div>
            <div>
              <label htmlFor="description">Description</label>
              <textarea required {...form.register("description")} />
            </div>
          </div>
          <button type="submit" disabled={isSubmitDisabled}>
            {isCreating ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </section>
  );
}
