import { t, tr } from "@/i18n";
import { Alert, Anchor, Box, Button, Container, Grid, Group, List, Skeleton, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconArrowLeft, IconClock, IconShoppingBagPlus, IconUsers } from "@tabler/icons-react";
import { Link, useParams } from "react-router-dom";
import { useRecipe } from "@/api/shop";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";
import { formatMoney } from "@/lib/format";
import { useRecipeBasket } from "./useRecipeBasket";

export function RecipeDetailPage() {
  const { slug = "" } = useParams();
  const { data: recipe, isLoading, isError } = useRecipe(slug);
  const basket = useRecipeBasket();

  if (isLoading) {
    return (
      <Container size="xl" py={48}>
        <Skeleton h={360} radius={28} />
      </Container>
    );
  }
  if (isError || !recipe) {
    return (
      <Container size="md" py={48}>
        <Alert color="red">{t("We couldn't find that recipe.")}</Alert>
      </Container>
    );
  }

  return (
    <Container size="xl" py={48}>
      <Anchor component={Link} to="/recipes" fw={600} mb="md" display="inline-flex" style={{ alignItems: "center", gap: 6 }}>
        <IconArrowLeft size={16} />{" "}{t("All recipes")}
      </Anchor>
      <PageHeader
        eyebrow={t("Recipe")}
        title={tr(recipe.title)}
        subtitle={tr(recipe.description)}
        actions={
          <Group gap="md" c="dimmed">
            <Group gap={4}>
              <IconClock size={16} />
              <Text fz="sm">{t("{0} min", recipe.minutes)}</Text>
            </Group>
            <Group gap={4}>
              <IconUsers size={16} />
              <Text fz="sm">{t("serves {0}", recipe.servings)}</Text>
            </Group>
          </Group>
        }
      />
      <Grid gap="xl">
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              {t("Method")}
            </Text>
            <List
              type="ordered"
              spacing="md"
              icon={undefined}
              listStyleType="none"
              styles={{ itemWrapper: { alignItems: "flex-start" }, itemLabel: { flex: 1 } }}
            >
              {recipe.steps.map((step, i) => (
                <List.Item
                  key={step}
                  icon={
                    <ThemeIcon radius="xl" size={28} variant="light">
                      {i + 1}
                    </ThemeIcon>
                  }
                >
                  {tr(step)}
                </List.Item>
              ))}
            </List>
          </Box>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              {t("What you need")}
            </Text>
            <Stack gap="sm">
              {recipe.ingredients.map(({ product, quantity }) => (
                <Group key={product.id} wrap="nowrap" gap="sm">
                  <Thumb src={product.imageUrl} alt="" size={48} />
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Anchor component={Link} to={`/product/${product.id}`} c="var(--mantine-color-text)" fw={600} fz="sm">
                      {tr(product.name)}
                    </Anchor>
                    <Text fz="xs" c={product.availableQuantity < quantity ? "berry.7" : "dimmed"}>
                      {quantity} × {formatMoney(product.price)}
                      {product.availableQuantity < quantity && t(" · running short")}
                    </Text>
                  </Box>
                  <Text fw={650} fz="sm">
                    {formatMoney(product.price * quantity)}
                  </Text>
                </Group>
              ))}
            </Stack>
            <Button
              fullWidth
              mt="lg"
              size="lg"
              color="tangerine"
              leftSection={<IconShoppingBagPlus size={18} />}
              loading={basket.pending}
              onClick={() => basket.add(recipe.slug, recipe.title)}
              data-testid="add-recipe"
            >
              {t("Add all · {0}", formatMoney(recipe.total))}
            </Button>
          </Box>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
