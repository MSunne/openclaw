import { useState } from "react";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateSkill } from "@/hooks/use-skills";

type ApiKeyDialogProps = {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  skillKey: string;
  skillName: string;
  primaryEnv?: string;
};

export function ApiKeyDialog({
  open,
  onOpenChange,
  skillKey,
  skillName,
  primaryEnv,
}: ApiKeyDialogProps) {
  const update = useUpdateSkill();
  const [value, setValue] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const close = (next: boolean) => {
    if (!next) {
      update.reset();
      setValue("");
      setJustSaved(false);
    }
    onOpenChange(next);
  };

  const onSave = async () => {
    await update.mutateAsync({ skillKey, apiKey: value });
    setJustSaved(true);
    setValue("");
  };

  const onClear = async () => {
    await update.mutateAsync({ skillKey, apiKey: "" });
    setJustSaved(true);
    setValue("");
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[color:var(--color-brand)]" />
            设置 API Key
          </DialogTitle>
          <DialogDescription>
            给 <span className="font-mono text-[color:var(--color-fg)]">{skillName}</span>{" "}
            设置访问凭据。密钥存放在本机 OpenClaw 配置里，不会回显。
          </DialogDescription>
        </DialogHeader>

        {primaryEnv && (
          <div className="mb-4 rounded-[var(--radius-sm)] border border-[color:var(--color-info)]/30 bg-[color:var(--color-info)]/10 px-3 py-2 text-xs text-[color:var(--color-info)]">
            该技能通常读取环境变量{" "}
            <code className="font-mono">{primaryEnv}</code>；填进来后 OpenClaw 会作为该值使用。
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="apiKey">API Key</Label>
          <Input
            id="apiKey"
            type="password"
            autoComplete="new-password"
            className="font-mono"
            placeholder="粘贴密钥"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (justSaved) {setJustSaved(false);}
            }}
          />
          <p className="text-xs text-[color:var(--color-fg-subtle)]">
            留空并点"清除"会移除已保存的值。
          </p>
        </div>

        {justSaved && !update.isError && (
          <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 px-3 py-2 text-sm text-[color:var(--color-success)]">
            <CheckCircle2 className="mt-0.5 h-4 w-4" />
            已保存。
          </div>
        )}
        {update.isError && (
          <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
            <AlertCircle className="mt-0.5 h-4 w-4" />
            <span className="font-mono text-xs">{update.error.message}</span>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={onClear}
            disabled={update.isPending}
            title="清除已保存的密钥"
            className="mr-auto text-[color:var(--color-danger)]"
          >
            <Trash2 className="h-4 w-4" />
            清除
          </Button>
          <Button
            variant="outline"
            onClick={() => close(false)}
            disabled={update.isPending}
          >
            关闭
          </Button>
          <Button
            onClick={onSave}
            disabled={update.isPending || value.length === 0}
          >
            {update.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
