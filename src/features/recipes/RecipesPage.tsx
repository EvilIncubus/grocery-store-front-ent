import { t, tr } from "@/i18n";
import { Alert, Box, Button, Container, Group, SimpleGrid, Skeleton, Text, Title } from "@mantine/core";
import { IconClock, IconShoppingBagPlus, IconUsers } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useRecipes } from "@/api/shop";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatMoney } from "@/lib/format";
import { ProductImage } from "@/features/storefront/ProductImage";
import { useRecipeBasket } from "./useRecipeBasket";
import classes from "./Recipes.module.css";

export function RecipesPage() {
  const { data, isLoading, isError } = useRecipes();
  const basket = useRecipeBasket();

  return (
    <Container size="xl" py={48}>
      <PageHeader
        eyebrow={t("Kitchen")}
        title={<>{t("Cook")}{" "}<em>{t("something good")}</em></>}
        subtitle={t("Pick a recipe and put everything it needs in your basket with one tap.")}
      />
      {isError && <Alert color="red">{t("Couldn't load recipes.")}</Alert>}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
        {isLoading && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} h={320} radius={28} />)}
        {(data ?? []).map((r) => (
          <Box key={r.slug} className={`surface ${classes.card}`} data-testid="recipe-card">
            <Link to={`/recipes/${r.slug}`} className={classes.art} aria-label={tr(r.title)}>
              {r.ingredients.slice(0, 3).map((i) => (
                <div key={i.product.id} className={classes.pic}>
                  <ProductImage src={i.product.imageUrl} alt="" />
                </div>
              ))}
            </Link>
            <Box p="lg" className={classes.body}>
              <Title order={3} fz={22}>
                <Link to={`/recipes/${r.slug}`} className={classes.title}>
                  {tr(r.title)}
                </Link>
              </Title>
              <Text c="dimmed" fz="sm" mt={6}>
                {tr(r.description)}
              </Text>
              <Group gap="md" mt="sm" c="dimmed">
                <Group gap={4}>
                  <IconClock size={15} />
                  <Text fz="xs">{t("{0} min", r.minutes)}</Text>
                </Group>
                <Group gap={4}>
                  <IconUsers size={15} />
                  <Text fz="xs">{t("serves {0}", r.servings)}</Text>
                </Group>
                <Text fz="xs">{t("{0} ingredients", r.ingredients.length)}</Text>
              </Group>
              <Group justify="space-between" mt="auto" pt="lg">
                <Text className="price" fz={22} c="var(--brand-text)">
                  {formatMoney(r.total)}
                </Text>
                <Button
                  color="tangerine"
                  leftSection={<IconShoppingBagPlus size={16} />}
                  loading={basket.pending}
                  onClick={() => basket.add(r.slug, r.title)}
                >
                  {t("Add all")}
                </Button>
              </Group>
            </Box>
          </Box>
        ))}
      </SimpleGrid>
    </Container>
  );
}
