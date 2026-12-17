<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\SystemSetting;
use App\Models\WebsiteBanner;
use App\Models\WebsiteBlog;
use App\Models\WebsiteCmsPage;
use App\Models\WebsiteDestination;
use App\Models\WebsiteGalleryPhoto;
use App\Models\WebsitePackageTheme;
use App\Models\WebsiteTestimonial;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WebsiteController extends Controller
{
    public const SETTING_KEY = 'website_settings';

    public function __construct(
        private readonly AuditService $auditService
    ) {}

    // ==================== WEBSITE SETTINGS ====================

    public function getSettings(): JsonResponse
    {
        $company = Company::active();
        return response()->json(['data' => $this->loadSettings($company->id, (string) ($company->trade_name ?? $company->legal_name ?? 'JUST Tours'))]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:180'],
            'logo_url' => ['nullable', 'string', 'max:500'],
            'favicon_url' => ['nullable', 'string', 'max:500'],
            'contact_phone' => ['nullable', 'string', 'max:40'],
            'contact_email' => ['nullable', 'email', 'max:191'],
            'whatsapp_number' => ['nullable', 'string', 'max:40'],
            'query_email' => ['nullable', 'email', 'max:191'],
            'contact_address' => ['nullable', 'string', 'max:1000'],
            'meta_title' => ['nullable', 'string', 'max:240'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'header_script' => ['nullable', 'string', 'max:10000'],
            'footer_script' => ['nullable', 'string', 'max:10000'],
            'facebook_url' => ['nullable', 'string', 'max:300'],
            'instagram_url' => ['nullable', 'string', 'max:300'],
            'youtube_url' => ['nullable', 'string', 'max:300'],
        ]);

        $company = Company::active();
        SystemSetting::updateOrCreate(
            ['company_id' => $company->id, 'key' => self::SETTING_KEY],
            ['value' => $data, 'updated_by' => $request->user()?->id]
        );

        $this->auditService->log('website.settings_updated', 'system_setting', $company->id, null, [
            'company_name' => $data['company_name'],
        ], $request->user());

        return response()->json(['data' => $this->loadSettings($company->id, (string) ($company->trade_name ?? $company->legal_name ?? 'JUST Tours'))]);
    }

    // ==================== CMS PAGES ====================

    public function cmsPages(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsiteCmsPage::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $kw = '%' . trim((string) $request->input('keyword')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', $kw)->orWhere('slug', 'like', $kw);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeCmsPage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'slug' => ['nullable', 'string', 'max:180', 'unique:website_cms_pages,slug'],
            'page_type' => ['sometimes', 'in:header,footer,page'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'content' => ['nullable', 'string', 'max:100000'],
            'meta_title' => ['nullable', 'string', 'max:200'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $slug = !empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['name']) . '-' . strtolower(Str::random(4));

        $page = WebsiteCmsPage::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'slug' => $slug,
            'page_type' => $data['page_type'] ?? 'page',
            'photo_url' => $data['photo_url'] ?? null,
            'content' => $data['content'] ?? null,
            'meta_title' => $data['meta_title'] ?? null,
            'meta_description' => $data['meta_description'] ?? null,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $page->load('creator:id,name')], 201);
    }

    public function updateCmsPage(Request $request, WebsiteCmsPage $page): JsonResponse
    {
        $this->ensureSameTenant($page, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:180'],
            'page_type' => ['sometimes', 'in:header,footer,page'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'content' => ['nullable', 'string', 'max:100000'],
            'meta_title' => ['nullable', 'string', 'max:200'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $page->update($data);
        return response()->json(['data' => $page->load('creator:id,name')]);
    }

    public function destroyCmsPage(Request $request, WebsiteCmsPage $page): JsonResponse
    {
        $this->ensureSameTenant($page, $request->user());
        $page->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== HOME BANNERS ====================

    public function banners(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsiteBanner::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderBy('sort_order')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $query->where('name', 'like', '%' . trim((string) $request->input('keyword')) . '%');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeBanner(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'subtitle' => ['nullable', 'string', 'max:240'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'cta_link' => ['nullable', 'string', 'max:300'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $banner = WebsiteBanner::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'subtitle' => $data['subtitle'] ?? null,
            'photo_url' => $data['photo_url'] ?? null,
            'cta_link' => $data['cta_link'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $banner->load('creator:id,name')], 201);
    }

    public function updateBanner(Request $request, WebsiteBanner $banner): JsonResponse
    {
        $this->ensureSameTenant($banner, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:180'],
            'subtitle' => ['nullable', 'string', 'max:240'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'cta_link' => ['nullable', 'string', 'max:300'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $banner->update($data);
        return response()->json(['data' => $banner->load('creator:id,name')]);
    }

    public function destroyBanner(Request $request, WebsiteBanner $banner): JsonResponse
    {
        $this->ensureSameTenant($banner, $request->user());
        $banner->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== WEBSITE DESTINATIONS ====================

    public function destinations(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsiteDestination::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $query->where('name', 'like', '%' . trim((string) $request->input('keyword')) . '%');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeDestination(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'tagline' => ['nullable', 'string', 'max:240'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:5000'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $dest = WebsiteDestination::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'slug' => Str::slug($data['name']),
            'tagline' => $data['tagline'] ?? null,
            'photo_url' => $data['photo_url'] ?? null,
            'description' => $data['description'] ?? null,
            'is_featured' => $data['is_featured'] ?? true,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $dest->load('creator:id,name')], 201);
    }

    public function updateDestination(Request $request, WebsiteDestination $destination): JsonResponse
    {
        $this->ensureSameTenant($destination, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:180'],
            'tagline' => ['nullable', 'string', 'max:240'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:5000'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        if (isset($data['name'])) {
            $data['slug'] = Str::slug($data['name']);
        }
        $destination->update($data);
        return response()->json(['data' => $destination->load('creator:id,name')]);
    }

    public function destroyDestination(Request $request, WebsiteDestination $destination): JsonResponse
    {
        $this->ensureSameTenant($destination, $request->user());
        $destination->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== WEBSITE BLOG ====================

    public function blogs(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsiteBlog::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $query->where('name', 'like', '%' . trim((string) $request->input('keyword')) . '%');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeBlog(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:200', 'unique:website_blogs,slug'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'content' => ['nullable', 'string', 'max:100000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $slug = !empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['name']) . '-' . strtolower(Str::random(4));

        $blog = WebsiteBlog::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'slug' => $slug,
            'photo_url' => $data['photo_url'] ?? null,
            'excerpt' => $data['excerpt'] ?? null,
            'content' => $data['content'] ?? null,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $blog->load('creator:id,name')], 201);
    }

    public function updateBlog(Request $request, WebsiteBlog $blog): JsonResponse
    {
        $this->ensureSameTenant($blog, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:200'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'content' => ['nullable', 'string', 'max:100000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $blog->update($data);
        return response()->json(['data' => $blog->load('creator:id,name')]);
    }

    public function destroyBlog(Request $request, WebsiteBlog $blog): JsonResponse
    {
        $this->ensureSameTenant($blog, $request->user());
        $blog->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== PHOTO GALLERY ====================

    public function gallery(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsiteGalleryPhoto::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $query->where('title', 'like', '%' . trim((string) $request->input('keyword')) . '%');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeGalleryPhoto(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['nullable', 'string', 'max:80'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $photo = WebsiteGalleryPhoto::create([
            'company_id' => Company::active()->id,
            'title' => $data['title'],
            'category' => $data['category'] ?? null,
            'photo_url' => $data['photo_url'] ?? null,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $photo->load('creator:id,name')], 201);
    }

    public function destroyGalleryPhoto(Request $request, WebsiteGalleryPhoto $photo): JsonResponse
    {
        $this->ensureSameTenant($photo, $request->user());
        $photo->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== TESTIMONIALS ====================

    public function testimonials(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsiteTestimonial::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $query->where('name', 'like', '%' . trim((string) $request->input('keyword')) . '%');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeTestimonial(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'destination' => ['nullable', 'string', 'max:160'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'rating' => ['sometimes', 'integer', 'min:1', 'max:5'],
            'quote' => ['required', 'string', 'max:2000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $item = WebsiteTestimonial::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'destination' => $data['destination'] ?? null,
            'photo_url' => $data['photo_url'] ?? null,
            'rating' => $data['rating'] ?? 5,
            'quote' => $data['quote'],
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $item->load('creator:id,name')], 201);
    }

    public function destroyTestimonial(Request $request, WebsiteTestimonial $testimonial): JsonResponse
    {
        $this->ensureSameTenant($testimonial, $request->user());
        $testimonial->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== PACKAGE THEMES ====================

    public function themes(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = WebsitePackageTheme::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $query->where('name', 'like', '%' . trim((string) $request->input('keyword')) . '%');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeTheme(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'photo_url' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $theme = WebsitePackageTheme::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'photo_url' => $data['photo_url'] ?? null,
            'description' => $data['description'] ?? null,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $theme->load('creator:id,name')], 201);
    }

    public function destroyTheme(Request $request, WebsitePackageTheme $theme): JsonResponse
    {
        $this->ensureSameTenant($theme, $request->user());
        $theme->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== PUBLIC WEBSITE PAYLOAD ====================

    public function publicWebsitePayload(): JsonResponse
    {
        $company = Company::active();

        return response()->json([
            'data' => [
                'settings' => $this->loadSettings($company->id, (string) ($company->trade_name ?? $company->legal_name ?? 'JUST Tours')),
                'banners' => WebsiteBanner::where('company_id', $company->id)->where('status', 'active')->orderBy('sort_order')->get(),
                'cms_pages' => WebsiteCmsPage::where('company_id', $company->id)->where('status', 'active')->get(['id', 'name', 'slug', 'page_type']),
                'destinations' => WebsiteDestination::where('company_id', $company->id)->where('status', 'active')->get(),
                'blogs' => WebsiteBlog::where('company_id', $company->id)->where('status', 'active')->orderByDesc('created_at')->limit(6)->get(),
                'gallery' => WebsiteGalleryPhoto::where('company_id', $company->id)->where('status', 'active')->orderByDesc('created_at')->get(),
                'testimonials' => WebsiteTestimonial::where('company_id', $company->id)->where('status', 'active')->orderByDesc('created_at')->get(),
                'themes' => WebsitePackageTheme::where('company_id', $company->id)->where('status', 'active')->get(),
            ],
        ]);
    }

    private function loadSettings(string $companyId, ?string $defaultCompanyName = ''): array
    {
        $row = SystemSetting::where('company_id', $companyId)
            ->where('key', self::SETTING_KEY)
            ->first();
        $val = is_array($row?->value) ? $row->value : [];

        return [
            'company_name' => $val['company_name'] ?? $defaultCompanyName,
            'logo_url' => $val['logo_url'] ?? '',
            'favicon_url' => $val['favicon_url'] ?? '',
            'contact_phone' => $val['contact_phone'] ?? '',
            'contact_email' => $val['contact_email'] ?? '',
            'whatsapp_number' => $val['whatsapp_number'] ?? '',
            'query_email' => $val['query_email'] ?? '',
            'contact_address' => $val['contact_address'] ?? '',
            'meta_title' => $val['meta_title'] ?? '',
            'meta_keywords' => $val['meta_keywords'] ?? '',
            'meta_description' => $val['meta_description'] ?? '',
            'header_script' => $val['header_script'] ?? '',
            'footer_script' => $val['footer_script'] ?? '',
            'facebook_url' => $val['facebook_url'] ?? '',
            'instagram_url' => $val['instagram_url'] ?? '',
            'youtube_url' => $val['youtube_url'] ?? '',
        ];
    }
}
