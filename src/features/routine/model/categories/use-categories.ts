import { useQuery } from "@tanstack/react-query";

import { categoryService } from "./category-service";

export const useCategories = () => useQuery({ queryKey: ["routine", "categories"], queryFn: categoryService.list });
