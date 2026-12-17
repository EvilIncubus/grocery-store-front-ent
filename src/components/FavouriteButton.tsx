import { t } from "@/i18n";
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconHeart, IconHeartFilled } from "@tabler/icons-react";
import { useFavourites, useIsCustomer, useToggleFavourite } from "@/api/shop";

/** Heart toggle, shown to signed-in customers only. */
export function FavouriteButton({ productId, name, size = 36 }: { productId: number; name: string; size?: number }) {
  const customer = useIsCustomer();
  const { data } = useFavourites();
  const toggle = useToggleFavourite();
  if (!customer) return null;
  const on = (data ?? []).some((p) => p.id === productId);
  const label = on ? t("Remove {0} from favourites", name) : t("Add {0} to favourites", name);
  return (
    <Tooltip label={on ? t("In your favourites") : t("Save for later")} openDelay={400}>
      <ActionIcon
        variant="white"
        color={on ? "berry" : "gray"}
        radius="xl"
        size={size}
        aria-label={label}
        aria-pressed={on}
        data-testid="favourite-toggle"
        loading={toggle.isPending}
        onClick={() => toggle.mutate({ productId, on: !on })}
        style={{ boxShadow: "var(--mantine-shadow-sm)" }}
      >
        {on ? <IconHeartFilled size={size * 0.5} /> : <IconHeart size={size * 0.5} />}
      </ActionIcon>
    </Tooltip>
  );
}
