import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import { blobRequest } from '@/shared/api/blob-request';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  GeneratePayload,
  RegistrationDefaults,
  RegistrationTemplate,
  TemplateKind,
} from './types';

const endpoint = ApiPath.INSPECTION_DOCS;
const templatePath = (kind: TemplateKind) => `${endpoint}/templates/${kind}`;

function unwrap<T extends object>(body: T | ApiResponse<T>): T {
  return 'data' in body ? body.data : body;
}

export const inspectionDocsApi = {
  async getDefaults(officerId: string) {
    const { data } = await axiosAuth.get<
      RegistrationDefaults | ApiResponse<RegistrationDefaults>
    >(`${endpoint}/defaults`, { params: { officerId } });
    return unwrap(data);
  },
  generate(payload: GeneratePayload) {
    return axiosAuth.post<Blob>(`${endpoint}/generate`, payload, {
      ...blobRequest,
      timeout: 60000,
    });
  },
  async getTemplates() {
    const { data } = await axiosAuth.get<
      RegistrationTemplate[] | ApiResponse<RegistrationTemplate[]>
    >(`${endpoint}/templates`);
    return unwrap(data);
  },
  async uploadTemplate(kind: TemplateKind, file: File) {
    const body = new FormData();
    body.append('file', file);
    await axiosAuth.put(templatePath(kind), body, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
  },
  async resetTemplate(kind: TemplateKind) {
    await axiosAuth.post(`${templatePath(kind)}/reset`);
  },
  downloadTemplate(kind: TemplateKind) {
    return axiosAuth.get<Blob>(`${templatePath(kind)}/file`, blobRequest);
  },
};
