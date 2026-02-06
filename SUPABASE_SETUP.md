# 이웃집 앱 - Supabase 설정 가이드

## 🎯 개요

이 앱은 Supabase PostgreSQL 데이터베이스를 사용하여 모든 데이터를 영구적으로 저장합니다.
KV Store 대신 실제 관계형 데이터베이스 테이블을 사용합니다.

## 📋 설정 순서

### 1. Supabase 프로젝트 확인

Figma Make에서 자동으로 Supabase가 연결되어 있습니다.
프로젝트 정보는 `/utils/supabase/info.tsx`에서 확인할 수 있습니다.

### 2. 데이터베이스 테이블 생성

**Supabase Dashboard 접속:**
1. Supabase Dashboard로 이동
2. 좌측 메뉴에서 **SQL Editor** 클릭
3. **New Query** 버튼 클릭

**스키마 실행:**
1. `/supabase-schema.sql` 파일의 전체 내용을 복사
2. SQL Editor에 붙여넣기
3. 우측 하단의 **RUN** 버튼 클릭
4. 성공 메시지 확인

### 3. 테이블 구조 확인

**생성된 테이블:**
- ✅ `apartments` - 아파트 정보
- ✅ `profiles` - 사용자 프로필
- ✅ `posts` - 게시글 (심부름/나눔)
- ✅ `post_images` - 게시글 이미지
- ✅ `applications` - 심부름 신청
- ✅ `participations` - 나눔 참여
- ✅ `notifications` - 알림
- ✅ `notification_settings` - 알림 설정
- ✅ `activity_logs` - 활동 기록

**Table Editor에서 확인:**
1. 좌측 메뉴에서 **Table Editor** 클릭
2. 모든 테이블이 표시되는지 확인

## 🔧 기술 스택

### Backend (Supabase Edge Function)
- **Hono** - 빠른 웹 프레임워크
- **@supabase/supabase-js** - Supabase 클라이언트
- **PostgreSQL** - 관계형 데이터베이스

### Frontend
- **React** - UI 프레임워크
- **TypeScript** - 타입 안정성
- **Tailwind CSS** - 스타일링

## 📊 데이터 흐름

```
Frontend (React)
    ↓
API Utils (/src/app/utils/api.ts)
    ↓
Supabase Edge Function (/supabase/functions/server/index.tsx)
    ↓
PostgreSQL Database (Supabase)
```

## 🔐 보안 설정

### Row Level Security (RLS)

현재는 **프로토타입 모드**로 모든 데이터에 접근 가능합니다.

**프로덕션 환경에서는:**
1. Supabase Dashboard → Authentication → Policies
2. 각 테이블에 적절한 RLS 정책 설정
3. 사용자별 데이터 접근 제한

**예시 정책:**
```sql
-- 사용자는 자신의 프로필만 수정 가능
create policy "Users can update own profile"
  on profiles for update
  using (user_id = current_user);

-- 사용자는 자신의 아파트 게시글만 조회 가능
create policy "Users see own apartment posts"
  on posts for select
  using (apartment_id in (
    select apartment_id from profiles 
    where user_id = current_user
  ));
```

## 🧪 테스트

### 데이터 삽입 테스트

**SQL Editor에서 실행:**
```sql
-- 테스트 프로필 생성
insert into profiles (user_id, apartment_id, phone, dong, ho, status)
values (
  'test-user-123',
  (select id from apartments where name = 'Green Hills Apartment'),
  '010-1234-5678',
  '101',
  '1001',
  'APPROVED'
);

-- 테스트 게시글 생성
insert into posts (apartment_id, author_id, type, title, content, status)
values (
  (select id from apartments where name = 'Green Hills Apartment'),
  'test-user-123',
  'HELP',
  '택배 받아주실 분 구해요',
  '오후 3시쯤 택배가 도착하는데 집에 없어서요. 대신 받아주실 수 있나요?',
  'OPEN'
);
```

### API 테스트

브라우저 콘솔에서:
```javascript
// 게시글 조회
const response = await fetch(
  'https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-96846ed7/apartments/APARTMENT_ID/posts',
  {
    headers: {
      'Authorization': 'Bearer YOUR_ANON_KEY'
    }
  }
);
const data = await response.json();
console.log(data);
```

## 📱 앱 기능

### 완전 구현된 기능
- ✅ 로그인 / 입주민 인증
- ✅ 게시글 작성 (심부름/나눔)
- ✅ 이미지 업로드 (최대 15장)
- ✅ 신청/참여 시스템
- ✅ 신청자 선택/확정
- ✅ 실시간 알림 (중요도 구분)
- ✅ 활동 이력 관리
- ✅ 개인정보 관리
- ✅ 차단 기능
- ✅ 신고 시스템
- ✅ 알림 설정

### 데이터 동기화
- 모든 데이터는 Supabase에 실시간 저장
- 여러 기기에서 동일한 데이터 접근
- 새로고침 시에도 데이터 유지

## 🐛 문제 해결

### 문제: "Failed to fetch" 에러
**해결:**
1. Supabase URL과 Key가 올바른지 확인
2. Edge Function이 배포되었는지 확인
3. CORS 설정 확인

### 문제: "relation does not exist" 에러
**해결:**
1. SQL 스키마가 실행되었는지 확인
2. Table Editor에서 테이블 존재 확인
3. 테이블 이름 대소문자 확인

### 문제: RLS 정책 오류
**해결:**
1. SQL Editor에서 RLS 비활성화:
```sql
alter table TABLE_NAME disable row level security;
```
2. 또는 모든 접근 허용 정책 추가:
```sql
create policy "Allow all" on TABLE_NAME for all using (true);
```

### 문제: 로그인 후 데이터가 안 보임
**해결:**
1. 브라우저 콘솔에서 에러 확인
2. Network 탭에서 API 응답 확인
3. profiles 테이블에 사용자가 APPROVED 상태인지 확인

## 📚 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [Hono 문서](https://hono.dev/)
- [PostgreSQL 문서](https://www.postgresql.org/docs/)

## 💡 개발 팁

### 데이터베이스 디버깅
```sql
-- 모든 게시글과 작성자 정보 조회
select 
  p.title,
  p.type,
  p.status,
  pr.dong,
  pr.ho,
  p.created_at
from posts p
join profiles pr on p.author_id = pr.user_id
order by p.created_at desc;

-- 신청 현황 조회
select 
  p.title,
  a.status,
  pr.dong,
  pr.ho
from applications a
join posts p on a.post_id = p.id
join profiles pr on a.applicant_id = pr.user_id;
```

### API 응답 로깅
서버 로그는 Supabase Dashboard → Edge Functions → Logs에서 확인할 수 있습니다.

## ✅ 체크리스트

설정 완료 확인:
- [ ] Supabase 프로젝트 연결 확인
- [ ] SQL 스키마 실행 완료
- [ ] 테이블 9개 생성 확인
- [ ] 기본 아파트 데이터 삽입 확인
- [ ] 앱 실행 및 로그인 테스트
- [ ] 게시글 작성 테스트
- [ ] 신청/참여 테스트
- [ ] 알림 수신 확인

모든 체크리스트를 완료하셨다면 앱을 사용할 준비가 완료되었습니다! 🎉
