
import type { Request, Response } from "express";

import { courseService } from "./course.service";

import {
  createCourseSchema,
  updateCourseSchema,
  courseIdSchema,
  courseStatusSchema,
  listCoursesSchema,
} from "./course.validation";

import { sendResponse } from "../../../../utils/api-response";

export const courseController = {
  async create(req: Request, res: Response) {
    const data = createCourseSchema.parse(req.body);

    const course = await courseService.create(data);

    return sendResponse(res, {
      statusCode: 201,
      message: "Course created successfully",
      data: course,
    });
  },

  async list(req: Request, res: Response) {
    const query = listCoursesSchema.parse(req.query);

    const result = await courseService.list(query);

    return sendResponse(res, {
      statusCode: 200,
      message: "Courses fetched successfully",
      data: result,
    });
  },

  async getById(req: Request, res: Response) {
    const { id } = courseIdSchema.parse(req.params);

    const course = await courseService.getById(id);

    return sendResponse(res, {
      statusCode: 200,
      message: "Course fetched successfully",
      data: course,
    });
  },

  async update(req: Request, res: Response) {
    const { id } = courseIdSchema.parse(req.params);
    const data = updateCourseSchema.parse(req.body);

    const course = await courseService.update(id, data);

    return sendResponse(res, {
      statusCode: 200,
      message: "Course updated successfully",
      data: course,
    });
  },

  async updateStatus(req: Request, res: Response) {
    const { id } = courseIdSchema.parse(req.params);
    const { isActive } = courseStatusSchema.parse(req.body);

    const course = await courseService.updateStatus(id, isActive);

    return sendResponse(res, {
      statusCode: 200,
      message: `Course ${isActive ? "activated" : "deactivated"} successfully`,
      data: course,
    });
  },


  async hardDelete(req: Request, res: Response) {
    const { id } = courseIdSchema.parse(req.params);

    const course = await courseService.hardDelete(id);

    return sendResponse(res, {
      statusCode: 200,
      message: "Course permanently deleted",
      data: course,
    });
  },

};
