<?php
session_start();

if(!isset($_SESSION['user_id'])) {
    header("Location: indexLogin.php");
    exit();
}

$userRole = $_SESSION['role'];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>User Management - Ichiban Bowl Ordering System</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body class="bg-gray-100 p-5">
    <?php include 'includes/navbar.php'; ?>
    <div x-data="userManagement()" x-init="init()" class="container mx-auto max-w-7xl">
        <div class="bg-white p-6 rounded-lg shadow-lg">
            <h1 class="text-3xl font-bold mb-6 text-gray-800">User Management</h1>
            <div class="overflow-x-auto">
                <div class="mb-4">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-lg font-semibold text-gray-800">Registered Users</h2>
                        <?php if($userRole === 'superAdmin'): ?>
                        <button
                            id="addUserBtn"
                            class="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
                            @click="openAddModal()"
                        >
                            + Add User Admin/SuperAdmin
                        </button>
                        <?php endif; ?>
                    </div>
                </div>
                <table class="min-w-full bg-white border border-gray-300 rounded-lg">
                    <thead class="bg-red-600 text-white">
                        <tr>
                            <th class="px-4 py-3 text-left font-semibold">User ID</th>
                            <th class="px-4 py-3 text-left font-semibold">Username</th>
                            <th class="px-4 py-3 text-left font-semibold">Full Name</th>
                            <th class="px-4 py-3 text-left font-semibold">Email</th>
                            <th class="px-4 py-3 text-left font-semibold">Role</th>
                            <th class="px-4 py-3 text-left font-semibold">Status</th>
                            <th class="px-4 py-3 text-left font-semibold">Date Added</th>
                            <th class="px-4 py-3 text-left font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="userTableBody" data-role="<?php echo htmlspecialchars($userRole); ?>">
                        <template x-if="loading">
                            <tr>
                                <td colspan="8" class="px-4 py-8 text-center text-gray-500">
                                    Loading users...
                                </td>
                            </tr>
                        </template>
                        <template x-if="!loading && users.length === 0">
                            <tr>
                                <td colspan="8" class="px-4 py-8 text-center text-gray-500">
                                    No users found.
                                </td>
                            </tr>
                        </template>
                        <template x-for="user in users" :key="user.user_id">
                            <tr class="border-b border-gray-200 hover:bg-gray-50">
                                <td class="px-4 py-3 text-gray-700" x-text="user.user_id"></td>
                                <td class="px-4 py-3 text-gray-700 font-medium" x-text="user.username"></td>
                                <td class="px-4 py-3 text-gray-700" x-text="user.first_name + ' ' + user.last_name"></td>
                                <td class="px-4 py-3 text-gray-700" x-text="user.email"></td>
                                <td class="px-4 py-3" x-html="roleBadge(user)"></td>
                                <td class="px-4 py-3" x-html="statusBadge(user)"></td>
                                <td class="px-4 py-3 text-gray-600 text-sm" x-text="formatDate(user.date_added)"></td>
                                <td class="px-4 py-3">
                                    <template x-if="canManage">
                                        <div class="flex items-center gap-2">
                                            <button
                                                :class="suspendColor(user)"
                                                class="transition-colors"
                                                @click="suspendUser(user)"
                                                :title="suspendText(user) + ' User'"
                                            >
                                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                                                    x-html="suspendIcon(user)">
                                                </svg>
                                            </button>
                                            <button
                                                class="text-red-600 hover:text-red-800 transition-colors"
                                                @click="deleteUser(user)"
                                                title="Delete User"
                                            >
                                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                                                    </path>
                                                </svg>
                                            </button>
                                        </div>
                                    </template>
                                    <template x-if="!canManage">
                                        <div class="flex items-center gap-2 text-gray-400" title="Only Super Admin can manage users">
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                                                x-html="suspendIcon(user)">
                                            </svg>
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                                                </path>
                                            </svg>
                                        </div>
                                    </template>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>
        </div>
        <?php include 'modal_folder/add_user.php'; ?>
    </div>
    <script src="assets/scripts_folder/user_management.js"></script>
</body>
</html>