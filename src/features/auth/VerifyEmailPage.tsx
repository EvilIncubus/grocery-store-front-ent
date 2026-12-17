import { useEffect, useState } from "react";
import { Alert, Anchor, Button, Center, PinInput, Stack, Text } from "@mantine/core";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { t } from "@/i18n";
import { AuthShell } from "@/components/layout/AuthShell";
import { useAuth } from "@/auth/AuthContext";
import { roleHome } from "@/auth/roleHome";
import { resendCode } from "@/api/auth";
import { apiMessage } from "@/api/shop";

const RESEND_AFTER = 60;

/** Step two of signing up: type the 6-digit code from the email. Also reached from login while unconfirmed. */
export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const { verify } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // a code has just been sent (by sign-up or the login that brought us here)
  const [wait, setWait] = useState(RESEND_AFTER);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  if (!email) return <Navigate to="/register" replace />;

  const submit = async (value: string) => {
    if (value.length !== 6 || submitting) return;
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const user = await verify(email, value);
      navigate(from && user.role === "CUSTOMER" ? from : roleHome(user.role), { replace: true });
    } catch (e) {
      setError(apiMessage(e) ?? t("Something went wrong. Please try again."));
      setCode("");
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendCode(email);
      setNotice(t("We sent a new code."));
      setWait(RESEND_AFTER);
    } catch (e) {
      setError(apiMessage(e) ?? t("Something went wrong. Please try again."));
    }
  };

  return (
    <AuthShell
      eyebrow={t("Almost there")}
      title={<>{t("Check")}{" "}<em>{t("your inbox")}</em></>}
      subtitle={t("We sent a 6-digit code to {0}. It is valid for 15 minutes.", email)}
      footer={
        <>
          {t("Wrong address?")}
          <Anchor component={Link} to="/register" fw={700}>
            {t("Sign up again")}
          </Anchor>
        </>
      }
    >
      <Stack gap="md">
        {error && (
          <Alert color="red" radius="lg" data-testid="verify-error">
            {error}
          </Alert>
        )}
        {notice && (
          <Alert color="forest" radius="lg">
            {notice}
          </Alert>
        )}
        <Center>
          <PinInput
            length={6}
            type="number"
            size="lg"
            oneTimeCode
            autoFocus
            value={code}
            onChange={(value) => {
              setCode(value);
              // the sixth digit (typed or pasted) sends it
              if (value.length === 6) void submit(value);
            }}
            disabled={submitting}
            aria-label={t("Confirmation code")}
            data-testid="verify-code"
          />
        </Center>
        <Button size="md" color="tangerine" loading={submitting} disabled={code.length !== 6} onClick={() => submit(code)} data-testid="verify-submit">
          {t("Confirm")}
        </Button>
        <Text ta="center" fz="sm" c="dimmed">
          {t("No email? Check the Spam folder.")}{" "}
          {wait > 0 ? (
            t("You can ask for a new code in {0} s.", wait)
          ) : (
            <Anchor component="button" type="button" fz="sm" fw={700} onClick={resend} data-testid="verify-resend">
              {t("Send a new code")}
            </Anchor>
          )}
        </Text>
      </Stack>
    </AuthShell>
  );
}
