import { useState } from 'react';
import { ArrowUpRight, Check, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { TodoPhaseInfo, TodoTask } from '../types';

interface TodoPlanViewProps {
  phases: TodoPhaseInfo[];
  tasks: TodoTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (phase: 1 | 2 | 3 | 4, title: string, detail: string) => void;
  onDeleteTask: (id: string) => void;
  onResetTasks: () => void;
  onOpenShopDemo: (shopId: string) => void;
}

export function TodoPlanView({
  phases,
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onResetTasks,
  onOpenShopDemo,
}: TodoPlanViewProps) {
  const [newPhase, setNewPhase] = useState<1 | 2 | 3 | 4>(3);
  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');

  const completedCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(
      newPhase,
      newTitle.trim(),
      newDetail.trim() || 'Added to your Point Fortin launch plan.'
    );
    setNewTitle('');
    setNewDetail('');
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Header & Progress */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-[#525C56]">
            Logical Execution Sequence · Small Wins First
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141916] [text-wrap:balance]">
            Launch To-Do Plan
          </h1>
          <p className="text-[15px] leading-relaxed text-[#525C56]">
            Follow this order to land paying Point Fortin clients quickly using
            the five small shops—before spending months on auto-parts catalogs,
            Odoo, or multi-agent AI.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="font-mono text-2xl font-semibold text-[#141916] tabular-nums">
              {completedCount}/{totalCount}
            </p>
            <p className="text-xs text-[#525C56] tabular-nums">{pct}% complete</p>
          </div>
          <button
            type="button"
            onClick={onResetTasks}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#525C56] hover:text-[#141916] bg-white border border-[#DFE4DC] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-[#E5E9E2] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#135D3B] transition-transform duration-200 origin-left"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>

      {/* Phases */}
      <div className="space-y-8">
        {phases.map((phaseInfo) => {
          const phaseTasks = tasks.filter((t) => t.phase === phaseInfo.phase);
          const phaseDone = phaseTasks.filter((t) => t.done).length;
          return (
            <section
              key={phaseInfo.phase}
              className="bg-white border border-[#DFE4DC] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-[#E5E9E2] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAFBF9]">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs text-[#525C56]">
                    <span className="font-mono tabular-nums">
                      0{phaseInfo.phase}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{phaseInfo.timeframe}</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#141916]">
                    {phaseInfo.title}
                  </h2>
                  <p className="text-sm text-[#525C56]">{phaseInfo.goal}</p>
                </div>
                <span className="font-mono text-xs font-medium text-[#525C56] tabular-nums shrink-0">
                  {phaseDone} of {phaseTasks.length} done
                </span>
              </div>

              <ul className="divide-y divide-[#E5E9E2]">
                {phaseTasks.map((task) => (
                  <li
                    key={task.id}
                    className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-[#FAFBF9] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="flex items-start gap-3.5 text-left flex-1 cursor-pointer group"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          task.done
                            ? 'bg-[#135D3B] border-[#135D3B] text-white'
                            : 'bg-white border-[#BFC8BC] group-hover:border-[#135D3B]'
                        }`}
                      >
                        {task.done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                      </span>
                      <span className="space-y-1">
                        <span
                          className={`block text-sm font-medium ${
                            task.done
                              ? 'line-through text-[#737D77]'
                              : 'text-[#141916]'
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="block text-xs leading-relaxed text-[#525C56]">
                          {task.detail}
                        </span>
                      </span>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {task.linkedShopId && (
                        <button
                          type="button"
                          onClick={() => onOpenShopDemo(task.linkedShopId!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#135D3B] bg-[#E6F0EB] hover:bg-[#D5E6DD] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Open demo
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {task.custom && (
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete task ${task.title}`}
                          className="p-1.5 text-[#737D77] hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Add Custom Task */}
      <form
        onSubmit={handleAdd}
        className="p-6 bg-white border border-[#DFE4DC] rounded-xl space-y-4"
      >
        <h3 className="font-display text-lg font-semibold text-[#141916]">
          Add your own task
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            aria-label="Task phase"
            value={newPhase}
            onChange={(e) => setNewPhase(Number(e.target.value) as 1 | 2 | 3 | 4)}
            className="px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
          >
            {phases.map((p) => (
              <option key={p.phase} value={p.phase}>
                Phase {p.phase}: {p.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title (e.g. Confirm domain name)"
            className="sm:col-span-2 px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newDetail}
            onChange={(e) => setNewDetail(e.target.value)}
            placeholder="Optional note or next action"
            className="flex-1 px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </form>
    </div>
  );
}
