import { useMutation, useQueryClient } from "@tanstack/react-query";

import { categoryService } from "./category-service";

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryService.update,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
