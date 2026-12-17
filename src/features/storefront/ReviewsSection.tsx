import { t, plural, tr } from "@/i18n";
import { useEffect, useState } from "react";
import { ActionIcon, Box, Button, Grid, Group, Progress, Rating, Stack, Text, Textarea, Title } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { apiMessage, useDeleteReview, useReviews, useSaveReview } from "@/api/shop";
import { useAuth } from "@/auth/AuthContext";
import { formatDate } from "@/lib/format";

export function ReviewsSection({ productId }: { productId: number }) {
  const { data } = useReviews(productId);
  const save = useSaveReview(productId);
  const remove = useDeleteReview();
  const { user } = useAuth();
  const moderator = user?.role === "STAFF" || user?.role === "ADMIN";
  const mine = data?.reviews.find((r) => r.mine);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    setRating(mine?.rating ?? 0);
    setComment(mine?.comment ?? "");
  }, [mine?.id, mine?.rating, mine?.comment, productId]);

  if (!data || (data.count === 0 && !data.canReview)) return null;

  const submit = () =>
    save.mutate(
      { rating, comment },
      {
        onSuccess: () => notifications.show({ color: "green", message: t("Thanks for your review") }),
        onError: (e) => notifications.show({ color: "red", message: apiMessage(e) ?? t("Couldn't save the review") }),
      },
    );

  return (
    <Box mt={56} data-testid="reviews">
      <Title order={2} mb="lg">
        {t("What shoppers")}{" "}<em>{t("say")}</em>
      </Title>
      <Grid gap="xl">
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Box className="surface" p="xl">
            {data.average ? (
              <>
                <Group gap="sm" align="center">
                  <Text className="price" fz={44} lh={1}>
                    {data.average.toFixed(1)}
                  </Text>
                  <div>
                    <Rating value={data.average} fractions={2} readOnly color="tangerine" />
                    <Text fz="xs" c="dimmed">
                      {data.count} {plural(data.count, "review", "reviews")}
                    </Text>
                  </div>
                </Group>
                <Stack gap={6} mt="md">
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <Group key={stars} gap="xs" wrap="nowrap">
                      <Text fz="xs" w={20}>
                        {stars}★
                      </Text>
                      <Progress value={(100 * data.breakdown[stars - 1]) / data.count} color="tangerine" style={{ flex: 1 }} />
                      <Text fz="xs" c="dimmed" w={24} ta="right">
                        {data.breakdown[stars - 1]}
                      </Text>
                    </Group>
                  ))}
                </Stack>
              </>
            ) : (
              <Text c="dimmed">{t("No reviews yet. Be the first.")}</Text>
            )}

            {data.canReview && (
              <Stack gap="xs" mt="lg" data-testid="review-form">
                <Text fw={700} fz="sm">
                  {mine ? t("Edit your review") : t("You bought this. How was it?")}
                </Text>
                <Rating value={rating} onChange={setRating} size="lg" color="tangerine" />
                <Textarea
                  placeholder={t("A few words (optional)")}
                  value={comment}
                  maxLength={600}
                  autosize
                  minRows={2}
                  onChange={(e) => setComment(e.currentTarget.value)}
                />
                <Button disabled={rating === 0} loading={save.isPending} onClick={submit}>
                  {mine ? t("Update") : t("Post review")}
                </Button>
              </Stack>
            )}
          </Box>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Stack gap="sm">
            {data.reviews.slice(0, 8).map((r) => (
              <Box key={r.id} className="surface" p="md" data-testid="review">
                <Group justify="space-between" wrap="nowrap">
                  <Group gap="sm">
                    <Text fw={700} fz="sm">
                      {r.mine ? t("You") : r.author}
                    </Text>
                    <Rating value={r.rating} readOnly size="xs" color="tangerine" />
                  </Group>
                  <Group gap={6} wrap="nowrap">
                    <Text fz="xs" c="dimmed">
                      {formatDate(r.createdAt)}
                    </Text>
                    {(r.mine || moderator) && (
                      <ActionIcon variant="subtle" color="red" aria-label={t("Delete review")} onClick={() => remove.mutate(r.id)}>
                        <IconTrash size={15} />
                      </ActionIcon>
                    )}
                  </Group>
                </Group>
                {r.comment && (
                  <Text fz="sm" mt={4}>
                    {tr(r.comment)}
                  </Text>
                )}
              </Box>
            ))}
          </Stack>
        </Grid.Col>
      </Grid>
    </Box>
  );
}
