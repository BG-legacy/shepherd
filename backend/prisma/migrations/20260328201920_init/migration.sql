-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'SHEPHERD', 'LEAD_SHEPHERD', 'PASTOR', 'CHURCH_ADMIN');

-- CreateEnum
CREATE TYPE "UserMode" AS ENUM ('MEMBER', 'SANCTUARY');

-- CreateEnum
CREATE TYPE "SheepState" AS ENUM ('THRIVING', 'WANDERING', 'LOST', 'NEW_LAMB');

-- CreateEnum
CREATE TYPE "OrgPlan" AS ENUM ('FREE', 'FLOCK', 'COUNCIL', 'CATHEDRAL');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('ACTIVE', 'TRANSFERRED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "PulseState" AS ENUM ('STRUGGLING', 'GETTING_BY', 'OKAY', 'THRIVING');

-- CreateEnum
CREATE TYPE "PostType" AS ENUM ('UPDATE', 'PRAYER', 'ANSWERED', 'MILESTONE', 'PRAISE', 'QUESTION');

-- CreateEnum
CREATE TYPE "ModerationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'FLAGGED', 'HUMAN_REVIEW');

-- CreateEnum
CREATE TYPE "ReactionType" AS ENUM ('PRAYER', 'HEART', 'CELEBRATE', 'AMEN');

-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('TEXT', 'VOICE', 'AI_DRAFT', 'CROOK', 'CHECK_IN', 'PRAYER');

-- CreateEnum
CREATE TYPE "CrookStatus" AS ENUM ('PENDING', 'SENT', 'DISMISSED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "MilestoneType" AS ENUM ('DAY_30', 'DAY_90', 'DAY_180', 'RECOVERED', 'STREAK');

-- CreateEnum
CREATE TYPE "CareActionType" AS ENUM ('MESSAGE', 'CROOK', 'MILESTONE', 'PULSE_RESPONSE', 'EVENT_INVITE', 'VOICE_NOTE', 'WELCOME');

-- CreateEnum
CREATE TYPE "NeglectAlertType" AS ENUM ('FAVORITE', 'NEGLECTED', 'CLUSTER', 'GHOST');

-- CreateEnum
CREATE TYPE "NeglectStatus" AS ENUM ('PENDING', 'NUDGED', 'ACTIONED', 'ESCALATED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "RsvpStatus" AS ENUM ('GOING', 'MAYBE', 'NOT_GOING');

-- CreateTable
CREATE TABLE "session" (
    "sid" VARCHAR NOT NULL,
    "sess" JSONB NOT NULL,
    "expire" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("sid")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "google_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "avatar_url" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "mode" "UserMode" NOT NULL DEFAULT 'MEMBER',
    "onboarding_step" INTEGER NOT NULL DEFAULT 1,
    "onboarding_complete" BOOLEAN NOT NULL DEFAULT false,
    "joined_via" TEXT,
    "life_stage" TEXT,
    "care_pref" TEXT,
    "currently_carrying" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sheep_state" "SheepState" NOT NULL DEFAULT 'NEW_LAMB',
    "neglect_score" INTEGER NOT NULL DEFAULT 0,
    "org_id" TEXT,
    "covenant_accepted" BOOLEAN NOT NULL DEFAULT false,
    "covenant_accepted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "last_active_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" VARCHAR(6) NOT NULL,
    "slug" TEXT NOT NULL,
    "plan" "OrgPlan" NOT NULL DEFAULT 'FREE',
    "city" TEXT,
    "state" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'America/New_York',
    "bio" TEXT,
    "attendance_range" TEXT,
    "worship_style" TEXT,
    "women_in_leadership" TEXT,
    "lgbtq_affirming" TEXT,
    "primary_language" TEXT NOT NULL DEFAULT 'english',
    "settings" JSONB NOT NULL DEFAULT '{}',
    "service_times" JSONB NOT NULL DEFAULT '[]',
    "onboarding_complete" BOOLEAN NOT NULL DEFAULT false,
    "pasture_score" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flocks" (
    "id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shepherd_id" TEXT,
    "pasture_score" INTEGER NOT NULL DEFAULT 0,
    "distribution_score" INTEGER NOT NULL DEFAULT 100,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flock_members" (
    "id" TEXT NOT NULL,
    "flock_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flock_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shepherd_assignments" (
    "id" TEXT NOT NULL,
    "shepherd_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "flock_id" TEXT NOT NULL,
    "status" "AssignmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "handoff_note" TEXT,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shepherd_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pulses" (
    "id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "state" "PulseState" NOT NULL,
    "note" TEXT,
    "voice_url" TEXT,
    "week_of" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pulses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "posts" (
    "id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "post_type" "PostType" NOT NULL DEFAULT 'UPDATE',
    "is_anonymous" BOOLEAN NOT NULL DEFAULT false,
    "moderation_status" "ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "crisis_flag" BOOLEAN NOT NULL DEFAULT false,
    "prayer_count" INTEGER NOT NULL DEFAULT 0,
    "reaction_count" INTEGER NOT NULL DEFAULT 0,
    "linked_post_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reactions" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "ReactionType" NOT NULL DEFAULT 'PRAYER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages" (
    "id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "message_type" "MessageType" NOT NULL DEFAULT 'TEXT',
    "crisis_flag" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crook_alerts" (
    "id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "shepherd_id" TEXT NOT NULL,
    "trigger_reason" TEXT NOT NULL,
    "context_data" JSONB NOT NULL DEFAULT '{}',
    "ai_draft" TEXT,
    "status" "CrookStatus" NOT NULL DEFAULT 'PENDING',
    "days_silent" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crook_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "milestones" (
    "id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "milestone_type" "MilestoneType" NOT NULL,
    "celebrated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shepherd_care_actions" (
    "id" TEXT NOT NULL,
    "shepherd_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "flock_id" TEXT NOT NULL,
    "action_type" "CareActionType" NOT NULL,
    "week_of" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shepherd_care_actions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "neglect_alerts" (
    "id" TEXT NOT NULL,
    "shepherd_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "flock_id" TEXT NOT NULL,
    "alert_type" "NeglectAlertType" NOT NULL,
    "days_neglected" INTEGER NOT NULL DEFAULT 0,
    "status" "NeglectStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "neglect_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "care_logs" (
    "id" TEXT NOT NULL,
    "shepherd_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "care_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "description" TEXT,
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3),
    "location" TEXT,
    "is_online" BOOLEAN NOT NULL DEFAULT false,
    "capacity" INTEGER,
    "audience" TEXT NOT NULL DEFAULT 'everyone',
    "flock_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_rsvps" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "status" "RsvpStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_rsvps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "announcement_type" TEXT NOT NULL,
    "is_pastoral_word" BOOLEAN NOT NULL DEFAULT false,
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "letters" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "entry_path" TEXT,
    "is_sanctuary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "letters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_sessions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "user_type" TEXT NOT NULL,
    "current_step" INTEGER NOT NULL DEFAULT 1,
    "total_steps" INTEGER NOT NULL DEFAULT 6,
    "answers" JSONB NOT NULL DEFAULT '{}',
    "step1_done" BOOLEAN NOT NULL DEFAULT false,
    "step2_done" BOOLEAN NOT NULL DEFAULT false,
    "step3_done" BOOLEAN NOT NULL DEFAULT false,
    "step4_done" BOOLEAN NOT NULL DEFAULT false,
    "step5_done" BOOLEAN NOT NULL DEFAULT false,
    "step6_done" BOOLEAN NOT NULL DEFAULT false,
    "step7_done" BOOLEAN NOT NULL DEFAULT false,
    "step8_done" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "onboarding_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invite_tokens" (
    "id" TEXT NOT NULL,
    "org_id" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "token" TEXT NOT NULL,
    "flock_id" TEXT,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    "accepted_at" TIMESTAMP(3),
    "accepted_by" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invite_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IDX_session_expire" ON "session"("expire");

-- CreateIndex
CREATE UNIQUE INDEX "users_google_id_key" ON "users"("google_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_code_key" ON "organizations"("code");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_slug_key" ON "organizations"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "flock_members_flock_id_member_id_key" ON "flock_members"("flock_id", "member_id");

-- CreateIndex
CREATE UNIQUE INDEX "shepherd_assignments_member_id_status_key" ON "shepherd_assignments"("member_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "pulses_member_id_week_of_key" ON "pulses"("member_id", "week_of");

-- CreateIndex
CREATE UNIQUE INDEX "reactions_post_id_user_id_type_key" ON "reactions"("post_id", "user_id", "type");

-- CreateIndex
CREATE UNIQUE INDEX "event_rsvps_event_id_member_id_key" ON "event_rsvps"("event_id", "member_id");

-- CreateIndex
CREATE UNIQUE INDEX "onboarding_sessions_user_id_key" ON "onboarding_sessions"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "invite_tokens_token_key" ON "invite_tokens"("token");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flocks" ADD CONSTRAINT "flocks_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flocks" ADD CONSTRAINT "flocks_shepherd_id_fkey" FOREIGN KEY ("shepherd_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flock_members" ADD CONSTRAINT "flock_members_flock_id_fkey" FOREIGN KEY ("flock_id") REFERENCES "flocks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flock_members" ADD CONSTRAINT "flock_members_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shepherd_assignments" ADD CONSTRAINT "shepherd_assignments_shepherd_id_fkey" FOREIGN KEY ("shepherd_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shepherd_assignments" ADD CONSTRAINT "shepherd_assignments_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shepherd_assignments" ADD CONSTRAINT "shepherd_assignments_flock_id_fkey" FOREIGN KEY ("flock_id") REFERENCES "flocks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pulses" ADD CONSTRAINT "pulses_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pulses" ADD CONSTRAINT "pulses_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_linked_post_id_fkey" FOREIGN KEY ("linked_post_id") REFERENCES "posts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "milestones" ADD CONSTRAINT "milestones_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "milestones" ADD CONSTRAINT "milestones_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shepherd_care_actions" ADD CONSTRAINT "shepherd_care_actions_shepherd_id_fkey" FOREIGN KEY ("shepherd_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shepherd_care_actions" ADD CONSTRAINT "shepherd_care_actions_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shepherd_care_actions" ADD CONSTRAINT "shepherd_care_actions_flock_id_fkey" FOREIGN KEY ("flock_id") REFERENCES "flocks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "care_logs" ADD CONSTRAINT "care_logs_shepherd_id_fkey" FOREIGN KEY ("shepherd_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "care_logs" ADD CONSTRAINT "care_logs_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_rsvps" ADD CONSTRAINT "event_rsvps_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_sessions" ADD CONSTRAINT "onboarding_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
