"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const orderFormSchema = z.object({
  taskDescription: z.string().min(10, "タスクの説明は10文字以上で入力してください"),
  priority: z.enum(["low", "normal", "high"]),
  deadline: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type OrderFormValues = z.infer<typeof orderFormSchema>;

interface OrderFormProps {
  agentId: string;
  agentName: string;
  pricePerTask?: number;
  onSubmit?: (data: OrderFormValues) => Promise<void>;
  onTrialRun?: (data: OrderFormValues) => Promise<void>;
}

export function OrderForm({
  agentId,
  agentName,
  pricePerTask,
  onSubmit,
  onTrialRun,
}: OrderFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTrial, setIsTrial] = useState(false);

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      taskDescription: "",
      priority: "normal",
      deadline: "",
      additionalNotes: "",
    },
  });

  const handleSubmit = async (data: OrderFormValues) => {
    if (!onSubmit) return;
    setIsSubmitting(true);
    setIsTrial(false);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrialRun = async () => {
    const data = form.getValues();
    if (!onTrialRun) return;
    setIsSubmitting(true);
    setIsTrial(true);
    try {
      await onTrialRun(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="taskDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>タスクの説明 *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="実行したいタスクの詳細を入力してください..."
                  className="min-h-[120px] resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                具体的に記述するほど、より正確な結果が得られます
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>優先度</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="優先度を選択" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="low">低</SelectItem>
                    <SelectItem value="normal">通常</SelectItem>
                    <SelectItem value="high">高</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="deadline"
            render={({ field }) => (
              <FormItem>
                <FormLabel>期限（任意）</FormLabel>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="additionalNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>補足情報（任意）</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="その他の要件や注意点があれば記入してください..."
                  className="min-h-[80px] resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Price Summary */}
        {pricePerTask && (
          <div className="rounded-lg border border-border bg-secondary/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">料金</span>
              <span className="text-lg font-semibold">
                ¥{pricePerTask.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleTrialRun}
            disabled={isSubmitting}
          >
            {isSubmitting && isTrial && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            お試し実行
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && !isTrial && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            <Send className="mr-2 h-4 w-4" />
            発注する
          </Button>
        </div>
      </form>
    </Form>
  );
}
