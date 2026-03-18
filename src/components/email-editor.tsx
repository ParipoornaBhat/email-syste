"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Editor from "@monaco-editor/react";
import { Send, Eye, X, Loader2, Code } from "lucide-react";
import { sendEmailAction } from "@/server/actions/email";
import { toast } from "sonner";

// Schema for validation
const emailSchema = z.object({
  to: z.string().optional(),
  cc: z.string().optional(),
  bcc: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  html: z.string().min(1, "Email body is required"),
}).refine(
  (data) => {
    return !!(data.to?.trim() || data.cc?.trim() || data.bcc?.trim());
  },
  {
    message: "At least one recipient (To, CC, or BCC) is required",
    path: ["to"],
  }
);

type EmailFormValues = z.infer<typeof emailSchema>;

const defaultHtml = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 20px; }
    h1 { color: #333; }
    .content { padding: 40px; background: #f9f9f9; border-radius: 12px; border: 1px solid #eee; }
    .footer { margin-top: 20px; font-size: 12px; color: #888; text-align: center; }
  </style>
</head>
<body>
  <div class="content">
    <h1>Hello World! 👋</h1>
    <p>This is a test email sent from our awesome new Emailing System.</p>
    <p>You can edit this HTML block in the editor to see changes live!</p>
  </div>
  <div class="footer">
    Sent with ♥ using Resend
  </div>
</body>
</html>`;

export function EmailEditor() {
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      html: defaultHtml,
    },
  });

  const htmlContent = watch("html");
  const formValues = watch();

  const handleEditorChange = (value: string | undefined) => {
    setValue("html", value || "");
  };

  const onSubmit = () => {
    // Open modal to confirm before sending
    setIsPreviewModalOpen(true);
  };

  const confirmSend = async () => {
    setIsSending(true);
    
    // We can also show a loading toast if desired, but we have the button spinner.
    const promise = async () => {
      const formData = new FormData();
      if (formValues.to) formData.append("to", formValues.to);
      if (formValues.cc) formData.append("cc", formValues.cc);
      if (formValues.bcc) formData.append("bcc", formValues.bcc);
      formData.append("subject", formValues.subject);
      formData.append("html", formValues.html);

      const res = await sendEmailAction(formData);
      if (!res.success) {
        throw new Error(res.error || "Failed to send email");
      }
      return res;
    };

    toast.promise(promise(), {
      loading: 'Sending email...',
      success: () => {
        setIsPreviewModalOpen(false);
        reset({ html: defaultHtml });
        return 'Email sent successfully! 🎉';
      },
      error: (err) => err.message,
      finally: () => setIsSending(false)
    });
  };

  // Preview styling
  const previewIframeProps = {
    srcDoc: htmlContent,
    title: "Email Preview",
    className: "w-full h-full border-0 rounded-md bg-white",
    sandbox: "allow-same-origin allow-popups",
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] bg-zinc-950 text-zinc-100 p-4 font-sans rounded-2xl mx-auto shadow-2xl border border-white/10 w-full max-w-7xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="flex flex-col md:flex-row gap-6 h-full relative z-10 w-full">
        {/* Editor Side */}
        <div className="flex-1 flex flex-col gap-4 bg-zinc-900/80 backdrop-blur-3xl rounded-xl p-6 border border-white/5 shadow-inner">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Send className="w-5 h-5 text-indigo-400" />
              Compose Email
            </h2>
          </div>

          <form id="email-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex gap-2 items-center">
                <label className="text-sm w-16 text-zinc-400 font-medium">To</label>
                <input
                  {...register("to")}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all placeholder:text-zinc-600 shadow-inner"
                  placeholder="Optional if CC/BCC is provided"
                />
              </div>
              {errors.to && <span className="text-red-400 text-xs ml-[4.5rem] -mt-2 block">{errors.to.message}</span>}

              <div className="flex gap-2 items-center">
                <label className="text-sm w-16 text-zinc-400 font-medium">CC</label>
                <input
                  {...register("cc")}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all shadow-inner placeholder:text-zinc-600"
                  placeholder="Optional"
                />
              </div>

              <div className="flex gap-2 items-center">
                <label className="text-sm w-16 text-zinc-400 font-medium">BCC</label>
                <input
                  {...register("bcc")}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all shadow-inner placeholder:text-zinc-600"
                  placeholder="Optional"
                />
              </div>

              <div className="flex gap-2 items-center">
                <label className="text-sm w-16 text-zinc-400 font-medium">Subject</label>
                <input
                  {...register("subject")}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all shadow-inner placeholder:text-zinc-600"
                  placeholder="Email Subject"
                />
              </div>
              {errors.subject && <span className="text-red-400 text-xs ml-[4.5rem] -mt-2 block">{errors.subject.message}</span>}
            </div>
          </form>

          <div className="flex-1 flex flex-col gap-2 mt-2 h-full overflow-hidden">
            <label className="text-sm text-zinc-400 font-medium flex items-center gap-2 mt-2">
                <Code className="w-4 h-4" />
                HTML Body
            </label>
            <div className="flex-1 border border-white/10 rounded-lg overflow-hidden bg-[#1e1e1e] shadow-inner relative">
              <Editor
                height="100%"
                defaultLanguage="html"
                theme="vs-dark"
                value={htmlContent}
                onChange={handleEditorChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: "on",
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                }}
              />
            </div>
          </div>

          <div className="flex justify-end items-center mt-2 pt-2 border-t border-white/5">
            <button
              type="submit"
              form="email-form"
              className="ml-auto bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg font-medium text-sm transition-all hover:shadow-lg hover:shadow-indigo-500/25 flex items-center gap-2 active:scale-95"
            >
              <Eye className="w-4 h-4" />
              Preview & Send
            </button>
          </div>
        </div>

        {/* Live Preview Side */}
        <div className="hidden md:flex flex-1 flex-col gap-4 bg-zinc-900/80 backdrop-blur-3xl rounded-xl p-6 border border-white/5 shadow-inner">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Eye className="w-5 h-5 text-emerald-400" />
            Live Preview
          </h2>
          <div className="flex-1 bg-white p-2 rounded-lg border border-white/10 overflow-hidden shadow-inner flex flex-col">
             <div className="bg-zinc-100 border-b border-zinc-200 px-4 py-2 flex gap-2 items-center rounded-t-md">
                 <div className="w-3 h-3 rounded-full bg-red-400"></div>
                 <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                 <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
             </div>
             <iframe {...previewIframeProps} className="w-full flex-1 border-0" />
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden transform transition-all">
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-zinc-900/50 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
                  <Send className="w-5 h-5 text-indigo-400" />
                  Review & Send
              </h3>
              <button 
                onClick={() => setIsPreviewModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-100 hover:bg-white/5 p-1.5 rounded-md transition-colors"
                disabled={isSending}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6 bg-zinc-950/50">
              <div className="grid grid-cols-[80px_1fr] gap-x-4 gap-y-3 text-sm bg-black/40 p-5 rounded-xl border border-white/5 shadow-inner">
                <div className="text-zinc-500 font-medium pt-0.5">To:</div>
                <div className="text-zinc-200">{formValues.to}</div>
                {formValues.cc && (
                  <>
                    <div className="text-zinc-500 font-medium pt-0.5">CC:</div>
                    <div className="text-zinc-200">{formValues.cc}</div>
                  </>
                )}
                {formValues.bcc && (
                  <>
                    <div className="text-zinc-500 font-medium pt-0.5">BCC:</div>
                    <div className="text-zinc-200">{formValues.bcc}</div>
                  </>
                )}
                <div className="text-zinc-500 font-medium pt-0.5">Subject:</div>
                <div className="text-zinc-200 font-medium">{formValues.subject}</div>
              </div>

              <div className="flex-1 min-h-[500px] border border-white/10 rounded-xl overflow-hidden bg-white shadow-inner flex flex-col">
                 <div className="bg-zinc-100 border-b border-zinc-200 px-4 py-2 flex gap-2 items-center text-xs text-zinc-500 font-medium justify-center relative">
                    <span className="absolute left-4 flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                        <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                    </span>
                    Preview
                 </div>
                 <iframe {...previewIframeProps} className="flex-1 w-full border-0" />
              </div>
            </div>

            <div className="p-5 border-t border-white/10 flex justify-end gap-3 bg-zinc-900/80 backdrop-blur-sm">
              <button
                onClick={() => setIsPreviewModalOpen(false)}
                disabled={isSending}
                className="px-5 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:bg-white/5 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmSend}
                disabled={isSending}
                className="px-6 py-2.5 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg shadow-indigo-500/25 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Confirm Send
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
