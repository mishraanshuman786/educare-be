
import type { Request, Response } from "express";

import { categoryService } from "./category.service";

import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  categoryStatusSchema,
  listCategoriesSchema,
} from "./category.validation";

import { sendResponse } from "../../../../utils/api-response";

export const categoryController = {
  async create(req: Request, res: Response) {
    const data = createCategorySchema.parse(req.body);

    const category = await categoryService.create(data);

    return sendResponse(res, {
      statusCode: 201,
      message: "Category created successfully",
      data: category,
    });
  },

  async list(req: Request, res: Response) {
    const query = listCategoriesSchema.parse(req.query);

    const result = await categoryService.list(query);

    return sendResponse(res, {
      statusCode: 200,
      message: "Categories fetched successfully",
      data: result,
    });
  },

  async getById(req: Request, res: Response) {
    const { id } = categoryIdSchema.parse(req.params);

    const category = await categoryService.getById(id);

    return sendResponse(res, {
      statusCode: 200,
      message: "Category fetched successfully",
      data: category,
    });
  },

  async update(req: Request, res: Response) {
    const { id } = categoryIdSchema.parse(req.params);
    const data = updateCategorySchema.parse(req.body);

    const category = await categoryService.update(id, data);

    return sendResponse(res, {
      statusCode: 200,
      message: "Category updated successfully",
      data: category,
    });
  },

  async updateStatus(req: Request, res: Response) {
    const { id } = categoryIdSchema.parse(req.params);
    const { isActive } = categoryStatusSchema.parse(req.body);

    const category = await categoryService.updateStatus(id, isActive);

    return sendResponse(res, {
      statusCode: 200,
      message: `Category ${isActive ? "activated" : "deactivated"} successfully`,
      data: category,
    });
  },
};
