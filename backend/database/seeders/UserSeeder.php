<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin Account
        User::updateOrCreate(
            ['email' => 'admin@pos.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('12345678'),
                'role' => 'admin',
            ]
        );

        // Cashier Account
        User::updateOrCreate(
            ['email' => 'cashier@pos.com'],
            [
                'name' => 'Cashier User',
                'password' => Hash::make('12345678'),
                'role' => 'cashier',
            ]
        );
    }
}