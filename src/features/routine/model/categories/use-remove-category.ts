import { useMutation, useQueryClient } from "@tanstack/react-query";

import { categoryService } from "./category-service";

export const useRemoveCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryService.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
