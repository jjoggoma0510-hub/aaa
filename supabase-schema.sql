-- ============================================
-- 이웃집 앱 데이터베이스 스키마
-- Supabase SQL Editor에서 실행하세요
-- ============================================

-- apartments
create table if not exists apartments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- profiles
create table if not exists profiles (
  user_id text primary key,
  apartment_id uuid not null references apartments(id),
  phone text,
  dong text not null,
  ho text not null,
  status text not null check (status in ('PENDING','APPROVED','BLOCKED')) default 'PENDING',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- posts
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid not null references apartments(id),
  author_id text not null references profiles(user_id),
  type text not null check (type in ('HELP','SHARE')),
  title text not null,
  content text not null,
  place text,
  items text,
  fee int,
  quantity int,
  is_food boolean default false,
  status text not null check (status in ('OPEN','IN_PROGRESS','CONFIRMED','CLOSED_BY_ADMIN','CLOSED')) default 'OPEN',
  cover_image_path text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- post_images
create table if not exists post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  path text not null,
  sort_index int default 0,
  created_at timestamptz default now()
);

-- applications (HELP)
create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  applicant_id text references profiles(user_id),
  status text not null check (status in ('APPLIED','CANCELED','CONFIRMED','NOT_SELECTED')) default 'APPLIED',
  created_at timestamptz default now(),
  unique (post_id, applicant_id)
);

-- participations (SHARE)
create table if not exists participations (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  participant_id text references profiles(user_id),
  status text not null check (status in ('JOINED','CANCELED','CONFIRMED','NOT_SELECTED')) default 'JOINED',
  created_at timestamptz default now(),
  unique (post_id, participant_id)
);

-- notifications
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references apartments(id),
  user_id text references profiles(user_id),
  type text not null,
  title text not null,
  body text not null,
  post_id uuid references posts(id),
  is_important boolean default false,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- notification_settings
create table if not exists notification_settings (
  user_id text primary key references profiles(user_id),
  in_app_enabled boolean default true,
  push_enabled boolean default true,
  toggle_apply boolean default true,
  toggle_cancel boolean default true,
  toggle_result boolean default true,
  toggle_admin boolean default true,
  toggle_activity boolean default true,
  updated_at timestamptz default now()
);

-- activity_logs
create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id),
  apartment_id uuid references apartments(id),
  actor_id text references profiles(user_id),
  event_type text not null,
  message text not null,
  created_at timestamptz default now()
);

-- ============================================
-- 인덱스 생성
-- ============================================

create index if not exists idx_profiles_apartment on profiles(apartment_id);
create index if not exists idx_profiles_status on profiles(status);

create index if not exists idx_posts_apartment on posts(apartment_id);
create index if not exists idx_posts_author on posts(author_id);
create index if not exists idx_posts_status on posts(status);
create index if not exists idx_posts_type on posts(type);
create index if not exists idx_posts_created on posts(created_at desc);

create index if not exists idx_post_images_post on post_images(post_id);

create index if not exists idx_applications_post on applications(post_id);
create index if not exists idx_applications_applicant on applications(applicant_id);
create index if not exists idx_applications_status on applications(status);

create index if not exists idx_participations_post on participations(post_id);
create index if not exists idx_participations_participant on participations(participant_id);
create index if not exists idx_participations_status on participations(status);

create index if not exists idx_notifications_user on notifications(user_id);
create index if not exists idx_notifications_apartment on notifications(apartment_id);
create index if not exists idx_notifications_read on notifications(is_read);
create index if not exists idx_notifications_created on notifications(created_at desc);

create index if not exists idx_activity_logs_post on activity_logs(post_id);
create index if not exists idx_activity_logs_apartment on activity_logs(apartment_id);
create index if not exists idx_activity_logs_actor on activity_logs(actor_id);

-- ============================================
-- RLS (Row Level Security) 정책 - 선택사항
-- ============================================

-- 프로토타입 단계에서는 RLS를 비활성화할 수 있습니다
-- 실제 프로덕션 환경에서는 적절한 RLS 정책을 설정하세요

alter table apartments enable row level security;
alter table profiles enable row level security;
alter table posts enable row level security;
alter table post_images enable row level security;
alter table applications enable row level security;
alter table participations enable row level security;
alter table notifications enable row level security;
alter table notification_settings enable row level security;
alter table activity_logs enable row level security;

-- 모든 사용자가 모든 데이터를 읽고 쓸 수 있도록 허용 (프로토타입용)
-- 주의: 프로덕션에서는 더 엄격한 정책을 사용하세요

create policy "Allow all for apartments" on apartments for all using (true);
create policy "Allow all for profiles" on profiles for all using (true);
create policy "Allow all for posts" on posts for all using (true);
create policy "Allow all for post_images" on post_images for all using (true);
create policy "Allow all for applications" on applications for all using (true);
create policy "Allow all for participations" on participations for all using (true);
create policy "Allow all for notifications" on notifications for all using (true);
create policy "Allow all for notification_settings" on notification_settings for all using (true);
create policy "Allow all for activity_logs" on activity_logs for all using (true);

-- ============================================
-- 초기 데이터 삽입
-- ============================================

-- 기본 아파트 생성
insert into apartments (name) 
values ('Green Hills Apartment')
on conflict do nothing;

-- 완료!
-- 이제 앱을 실행하고 테스트할 수 있습니다.
