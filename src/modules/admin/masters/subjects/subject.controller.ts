import type { Request, Response } from "express";

import { subjectService } from "./subject.service";

import {
  createSubjectSchema,
  updateSubjectSchema,
  subjectIdSchema,
  subjectStatusSchema,
  listSubjectsSchema,
} from "./subject.validation";

import { sendResponse } from "../../../../utils/api-response";

export const subjectController = {
  async create(req: Request, res: Response) {
    const data = createSubjectSchema.parse(req.body);

    const subject = await subjectService.create(data);

    return sendResponse(res, {
      statusCode: 201,
      message: "Subject created successfully",
      data: subject,
    });
  },

  async list(req: Request, res: Response) {
    const query = listSubjectsSchema.parse(req.query);

    const result = await subjectService.list(query);

    return sendResponse(res, {
      statusCode: 200,
      message: "Subjects fetched successfully",
      data: result,
    });
  },

  async getById(req: Request, res: Response) {
    const { id } = subjectIdSchema.parse(req.params);

    const subject = await subjectService.getById(id);

    return sendResponse(res, {
      statusCode: 200,
      message: "Subject fetched successfully",
      data: subject,
    });
  },

  async update(req: Request, res: Response) {
    const { id } = subjectIdSchema.parse(req.params);
    const data = updateSubjectSchema.parse(req.body);

    const subject = await subjectService.update(id, data);

    return sendResponse(res, {
      statusCode: 200,
      message: "Subject updated successfully",
      data: subject,
    });
  },

  async updateStatus(req: Request, res: Response) {
    const { id } = subjectIdSchema.parse(req.params);
    const { isActive } = subjectStatusSchema.parse(req.body);

    const subject = await subjectService.updateStatus(id, isActive);

    return sendResponse(res, {
      statusCode: 200,
      message: `Subject ${isActive ? "activated" : "deactivated"} successfully`,
      data: subject,
    });
  },
};