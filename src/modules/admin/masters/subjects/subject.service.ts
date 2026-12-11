import { subjectRepository } from "../../../../common/repositories/subject.repository";
import { ApiError } from "../../../../utils/api-error";

import type {
  CreateSubjectInput,
  UpdateSubjectInput,
  ListSubjectsInput,
} from "./subject.validation";

export const subjectService = {
  async create(data: CreateSubjectInput) {
    const name = data.name.trim();

    const existingSubject = await subjectRepository.findByName(name);

    if (existingSubject) {
      throw new ApiError(409, "Subject name already exists");
    }

    return subjectRepository.create({ name });
  },

  async list(query: ListSubjectsInput) {
    const { page, limit, ...filters } = query;

    const result = await subjectRepository.list({
      ...filters,
      limit,
      offset: (page - 1) * limit,
    });

    return {
      subjects: result.items,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    };
  },

  async getById(id: string) {
    const subject = await subjectRepository.findById(id);

    if (!subject) {
      throw new ApiError(404, "Subject not found");
    }

    return subject;
  },

  async update(id: string, data: UpdateSubjectInput) {
    const existing = await subjectRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Subject not found");
    }

    const name = data.name?.trim() ?? existing.name;

    if (name !== existing.name) {
      const duplicateSubject = await subjectRepository.findByName(name);

      if (duplicateSubject) {
        throw new ApiError(409, "Subject name already exists");
      }
    }

    return subjectRepository.update(id, { name });
  },

  async updateStatus(id: string, isActive: boolean) {
    const existing = await subjectRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Subject not found");
    }

    return subjectRepository.updateStatus(id, isActive);
  },
};