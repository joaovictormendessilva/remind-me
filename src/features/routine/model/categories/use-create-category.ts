import { useMutation, useQueryClient } from "@tanstack/react-query";

import { categoryService } from "./category-service";

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
