import { SectionChat } from './SectionChat';

export interface SectionData {
    code: number;
    message: string;
    data: {
        chatSection: SectionChat[];
    };
}
