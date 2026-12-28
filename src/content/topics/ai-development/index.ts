import type { TopicDef } from '../../types';
import { llmFoundations } from './llm-foundations/section';
import { harness } from './harness/section';
import { agentLoops } from './agent-loops/section';
import { agentMemory } from './agent-memory/section';
import { selfImprovement } from './self-improvement/section';
import { skillsDesign } from './skills-design/section';
import { mcp } from './mcp/section';
import { multiAgent } from './multi-agent/section';
import { rag } from './rag/section';
import { claudeCode } from './claude-code/section';
import { topicQuiz, topicTasks } from './topic-cross';

export const aiDevelopment: TopicDef = {
  id: 'ai-development',
  title: { ru: 'AI-разработка', en: 'AI Development' },
  summary: {
    ru: 'Агентный харнесс, циклы, память, самоулучшение, скиллы, MCP, мультиагентные системы, RAG, Claude Code.',
    en: 'Agent harness, loops, memory, self-improvement, skills, MCP, multi-agent systems, RAG, Claude Code.',
  },
  badge: 'AI',
  hue: 300,
  sections: [llmFoundations, harness, agentLoops, agentMemory, selfImprovement, skillsDesign, mcp, multiAgent, rag, claudeCode],
  quiz: topicQuiz,
  tasks: topicTasks,
};
