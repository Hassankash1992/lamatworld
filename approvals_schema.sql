-- ═══════════════════════════════════════════════════════
-- LAMAT's World — Approvals Schema
-- ═══════════════════════════════════════════════════════

-- 1. Create Approvals Table
CREATE TABLE public.approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  approver_id UUID REFERENCES public.profiles(id), -- Nullable until assigned or approved
  target_type TEXT NOT NULL, -- 'task_completion', 'reward_redemption', 'points_adjustment'
  target_id UUID NOT NULL,
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  requester_comment TEXT,
  approver_comment TEXT,
  metadata JSONB, -- Additional context (e.g., points awarded, task title)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add RLS Policies
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;

-- Admins and Department Heads can see all approvals for their departments (simplifying here for now)
CREATE POLICY "Approvers can view all approvals." ON public.approvals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE public.profiles.id = auth.uid()
      AND public.profiles.role IN ('admin', 'department_head')
    )
    OR auth.uid() = requester_id
  );

-- Only Admins and Department Heads can update approval status
CREATE POLICY "Approvers can update approval status." ON public.approvals
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE public.profiles.id = auth.uid()
      AND public.profiles.role IN ('admin', 'department_head')
    )
  );

-- Anyone can create an approval request for themselves
CREATE POLICY "Users can create approval requests." ON public.approvals
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

-- 3. Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.approvals;
