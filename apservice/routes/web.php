<?php

/** @var \Laravel\Lumen\Routing\Router $router */

/*
|--------------------------------------------------------------------------
| Application Routes
|--------------------------------------------------------------------------
|
| Here is where you can register all of the routes for an application.
| It is a breeze. Simply tell Lumen the URIs it should respond to
| and give it the Closure to call when that URI is requested.
|
*/

$router->get('/', 'C_home@index');
$router->post('/auth', 'C_home@auth');

$router->post('/send_email', 'C_home@send_email');
$router->post('/check_token', 'C_home@check_token');
$router->get('/home/approve', 'C_home@approve');
$router->get('/home/revise', 'C_home@revise');
$router->post('/home/revise_process', 'C_home@reviseProcess');
$router->get('/check_db', 'C_home@check_db');

$router->group(['middleware' => 'jwt'], function () use ($router) {
    $router->post('/uploadfile', 'C_home@uploadfile');
    $router->post('/reload', 'C_home@reload');
    $router->post('/{A}/{B}', 'C_home@general');
});
